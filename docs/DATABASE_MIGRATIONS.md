# Database migrations and logging

PowerMe uses Flyway for schema changes. Hibernate is set to `ddl-auto=validate`, so it checks the mapped schema at startup but does not create or alter tables.

The first migration is `V1__initial_powerme_schema.sql`. A fresh database receives the complete initial schema from that migration. An existing non-empty database with no Flyway history is baselined at version 1, because the previous `ddl-auto=update` startup already created its schema. Flyway then applies future migrations above version 1. If Hibernate validation fails after baseline, compare the existing schema with the JPA entities and add a forward migration before starting the application.

Add later schema changes as new files under `powerme-backend/src/main/resources/db/migration`, for example `V2__add_some_column.sql`. Do not edit a migration after it has been applied; Flyway stores its checksum.

The default profile is `prod`: Spring Security and Spring Web use INFO logging and Hibernate SQL output is off. For local troubleshooting, start the backend with the development profile:

```powershell
$env:SPRING_PROFILES_ACTIVE = "dev"
.\mvnw.cmd spring-boot:run
```

The development profile enables Spring Security TRACE and Spring Web DEBUG. Keep it out of production logs because detailed authentication traces can contain request and identity details.
