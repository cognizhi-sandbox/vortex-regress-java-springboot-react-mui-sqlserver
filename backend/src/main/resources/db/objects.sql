-- What Hibernate cannot make, run after it creates the tables. {schema} is this process's own
-- schema; a line holding GO ends a statement.
CREATE VIEW {schema}.app_user_name AS SELECT id, name FROM {schema}.app_user
GO
CREATE PROCEDURE {schema}.rename_user @id bigint, @name nvarchar(200) AS
BEGIN
  SET NOCOUNT ON;
  IF NOT EXISTS (SELECT 1 FROM {schema}.app_user WHERE id = @id)
    THROW 50001, N'No user has that id.', 1;
  UPDATE {schema}.app_user SET name = @name WHERE id = @id;
END
GO
CREATE TRIGGER {schema}.app_user_email_lower ON {schema}.app_user AFTER INSERT, UPDATE AS
BEGIN
  SET NOCOUNT ON;
  UPDATE u SET email = LOWER(u.email)
    FROM {schema}.app_user u JOIN inserted i ON i.id = u.id
    WHERE u.email COLLATE Latin1_General_CS_AS <> LOWER(u.email);
END
GO
CREATE TRIGGER {schema}.time_entry_rules ON {schema}.time_entry AFTER INSERT, UPDATE AS
BEGIN
  SET NOCOUNT ON;
  DECLARE @actor nvarchar(255) = CAST(SESSION_CONTEXT(N'actor') AS nvarchar(255));
  IF @actor IS NULL
    THROW 50003, N'No actor is set for this change: set the session actor first.', 1;
  -- A change dated in a locked week, or moving an entry out of one, is refused. A week is its Monday.
  IF EXISTS (
    SELECT 1 FROM (SELECT entry_date FROM inserted UNION SELECT entry_date FROM deleted) d
      JOIN {schema}.week_lock w
        ON w.week_start = DATEADD(DAY, -((DATEPART(WEEKDAY, d.entry_date) + @@DATEFIRST - 2) % 7), d.entry_date))
    THROW 50002, N'This week is locked: entries dated in it can''t be added or changed.', 1;
  -- The note: trimmed, runs of spaces collapsed to one, a blank one stored as no note.
  UPDATE t SET note = x.tidy
    FROM {schema}.time_entry t
    JOIN inserted i ON i.id = t.id
    CROSS APPLY (SELECT NULLIF(LTRIM(RTRIM(REPLACE(REPLACE(REPLACE(t.note, N' ', N'<>'), N'><', N''), N'<>', N' '))), N'') AS tidy) x
    WHERE t.note IS NOT NULL AND t.note COLLATE Latin1_General_BIN2 <> ISNULL(x.tidy, N'') COLLATE Latin1_General_BIN2;
  -- The audit record holds identifiers and hours, never the note.
  INSERT INTO {schema}.audit_record (occurred_at, actor, action, table_name, row_id, before_value, after_value)
    SELECT SYSUTCDATETIME(), @actor, CASE WHEN d.id IS NULL THEN N'INSERT' ELSE N'UPDATE' END, N'time_entry',
        CAST(i.id AS nvarchar(64)),
        CASE WHEN d.id IS NULL THEN NULL ELSE
          CONCAT(N'{"owner":"', STRING_ESCAPE(d.owner, 'json'), N'","date":"', d.entry_date, N'","hours":', d.hours, N'}') END,
        CONCAT(N'{"owner":"', STRING_ESCAPE(i.owner, 'json'), N'","date":"', i.entry_date, N'","hours":', i.hours, N'}')
      FROM inserted i LEFT JOIN deleted d ON d.id = i.id;
END
GO
CREATE TRIGGER {schema}.time_entry_audit_delete ON {schema}.time_entry AFTER DELETE AS
BEGIN
  SET NOCOUNT ON;
  DECLARE @actor nvarchar(255) = CAST(SESSION_CONTEXT(N'actor') AS nvarchar(255));
  IF @actor IS NULL
    THROW 50003, N'No actor is set for this change: set the session actor first.', 1;
  INSERT INTO {schema}.audit_record (occurred_at, actor, action, table_name, row_id, before_value, after_value)
    SELECT SYSUTCDATETIME(), @actor, N'DELETE', N'time_entry', CAST(d.id AS nvarchar(64)),
        CONCAT(N'{"owner":"', STRING_ESCAPE(d.owner, 'json'), N'","date":"', d.entry_date, N'","hours":', d.hours, N'}'), NULL
      FROM deleted d;
END
GO
CREATE TRIGGER {schema}.week_lock_audit ON {schema}.week_lock AFTER INSERT, UPDATE, DELETE AS
BEGIN
  SET NOCOUNT ON;
  DECLARE @actor nvarchar(255) = CAST(SESSION_CONTEXT(N'actor') AS nvarchar(255));
  IF @actor IS NULL
    THROW 50003, N'No actor is set for this change: set the session actor first.', 1;
  INSERT INTO {schema}.audit_record (occurred_at, actor, action, table_name, row_id, before_value, after_value)
    SELECT SYSUTCDATETIME(), @actor,
        CASE WHEN d.week_start IS NULL THEN N'INSERT' WHEN i.week_start IS NULL THEN N'DELETE' ELSE N'UPDATE' END,
        N'week_lock', CONVERT(nvarchar(64), COALESCE(i.week_start, d.week_start), 23),
        CASE WHEN d.week_start IS NULL THEN NULL ELSE CONCAT(N'{"locked_by":"', STRING_ESCAPE(d.locked_by, 'json'), N'"}') END,
        CASE WHEN i.week_start IS NULL THEN NULL ELSE CONCAT(N'{"locked_by":"', STRING_ESCAPE(i.locked_by, 'json'), N'"}') END
      FROM inserted i FULL JOIN deleted d ON d.week_start = i.week_start;
END
GO
CREATE VIEW {schema}.daily_totals AS
  SELECT owner, entry_date, SUM(hours) AS total_hours
    FROM {schema}.time_entry
    GROUP BY owner, entry_date
GO
CREATE PROCEDURE {schema}.lock_week @week_start date, @locked_by nvarchar(255) AS
BEGIN
  SET NOCOUNT ON;
  -- A week is its Monday: the date given may be any day of it.
  DECLARE @monday date = DATEADD(DAY, -((DATEPART(WEEKDAY, @week_start) + @@DATEFIRST - 2) % 7), @week_start);
  IF EXISTS (SELECT 1 FROM {schema}.week_lock WHERE week_start = @monday)
    THROW 50004, N'This week is already locked.', 1;
  -- The audit trigger on week_lock names the Admin as the actor.
  EXEC sp_set_session_context @key = N'actor', @value = @locked_by;
  INSERT INTO {schema}.week_lock (week_start, locked_by, locked_at) VALUES (@monday, @locked_by, SYSUTCDATETIME());
END
GO
