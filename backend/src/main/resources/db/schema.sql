    create table app_user (
        id bigint not null,
        name nvarchar(200) not null,
        email nvarchar(320) not null,
        primary key (id)
    );

    create table audit_record (
        id bigint identity not null,
        occurred_at datetime2(7) not null,
        action nvarchar(10) not null,
        row_id nvarchar(64) not null,
        table_name nvarchar(64) not null,
        after_value nvarchar(1000),
        before_value nvarchar(1000),
        actor nvarchar(255) not null,
        primary key (id)
    );

    create table owner_name (
        name nvarchar(200) not null,
        subject nvarchar(255) not null,
        primary key (subject)
    );

    create table time_entry (
        entry_date date not null,
        hours numeric(4,2) not null,
        id bigint identity not null,
        note nvarchar(500),
        owner nvarchar(255) not null,
        primary key (id)
    );

    create table time_entry_idempotency (
        entry_id bigint not null,
        id bigint identity not null,
        idempotency_key nvarchar(64) not null,
        request_hash nvarchar(64) not null,
        owner nvarchar(255) not null,
        primary key (id)
    );

    create table week_lock (
        week_start date not null,
        locked_at datetime2(7) not null,
        locked_by nvarchar(255) not null,
        primary key (week_start)
    );

    alter table app_user 
       add constraint UK1j9d9a06i600gd43uu3km82jw unique (email);

    create index ix_time_entry_owner_date 
       on time_entry (owner, entry_date desc, id desc);

    create index ix_time_entry_date 
       on time_entry (entry_date desc, id desc);

    alter table time_entry_idempotency 
       add constraint UKd1tl3moke7u5dk4nhvwg6xl6b unique (owner, idempotency_key);
