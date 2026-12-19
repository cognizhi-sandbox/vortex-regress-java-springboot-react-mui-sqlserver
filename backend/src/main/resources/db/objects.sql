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
CREATE TRIGGER {schema}.time_entry_tidy_note ON {schema}.time_entry AFTER INSERT AS
BEGIN
  SET NOCOUNT ON;
  -- Trim both ends and collapse every run of white space (spaces, tabs, line breaks) to one space,
  -- whichever way the row got in. NCHAR(1) and NCHAR(2) are markers that no note holds.
  UPDATE t SET note = LTRIM(RTRIM(
      REPLACE(REPLACE(REPLACE(
        REPLACE(REPLACE(REPLACE(t.note, NCHAR(9), N' '), NCHAR(10), N' '), NCHAR(13), N' '),
        N' ', NCHAR(1) + NCHAR(2)), NCHAR(2) + NCHAR(1), N''), NCHAR(1) + NCHAR(2), N' ')))
    FROM {schema}.time_entry t JOIN inserted i ON i.id = t.id;
END
GO
CREATE VIEW {schema}.daily_totals AS
  SELECT user_id, entry_date, SUM(hours) AS total_hours
  FROM {schema}.time_entry
  GROUP BY user_id, entry_date
GO
CREATE PROCEDURE {schema}.lock_week @monday date AS
BEGIN
  SET NOCOUNT ON;
  -- Locking a locked week changes nothing.
  IF NOT EXISTS (SELECT 1 FROM {schema}.locked_weeks WITH (UPDLOCK, HOLDLOCK) WHERE monday = @monday)
    INSERT INTO {schema}.locked_weeks (monday) VALUES (@monday);
END
GO
CREATE TRIGGER {schema}.time_entry_locked_week ON {schema}.time_entry AFTER INSERT, UPDATE AS
BEGIN
  SET NOCOUNT ON;
  -- 1900-01-01 was a Monday, so the day count modulo 7 is the weekday offset from Monday.
  IF EXISTS (
    SELECT 1 FROM inserted i JOIN {schema}.locked_weeks l
      ON l.monday = DATEADD(day, -(DATEDIFF(day, '19000101', i.entry_date) % 7), i.entry_date))
    THROW 50002, N'The week is locked.', 1;
END
GO
