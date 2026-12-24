package com.powerme.powermebackend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DatabaseMigration implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseMigration(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        jdbcTemplate.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_number varchar(255)");
        jdbcTemplate.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS date_of_birth date");
        jdbcTemplate.execute("CREATE UNIQUE INDEX IF NOT EXISTS uk_users_phone_number ON users(phone_number) WHERE phone_number IS NOT NULL");
        jdbcTemplate.execute("CREATE UNIQUE INDEX IF NOT EXISTS uk_users_email_lower ON users (lower(email))");
        try {
            jdbcTemplate.execute("CREATE UNIQUE INDEX IF NOT EXISTS uk_users_username_lower ON users (lower(username))");
        } catch (Exception ignored) {
            // Existing duplicate usernames differing only by case prevent creating the index until cleaned up.
        }
        jdbcTemplate.execute("CREATE UNIQUE INDEX IF NOT EXISTS uk_users_phone_digits ON users ((regexp_replace(phone_number, '[^0-9]', '', 'g'))) WHERE phone_number IS NOT NULL AND regexp_replace(phone_number, '[^0-9]', '', 'g') <> ''");
        jdbcTemplate.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_photo bytea");
        jdbcTemplate.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_photo_type varchar(255)");
        jdbcTemplate.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS bio text");

        migrateOidColumn("posts", "image_data");
        migrateOidColumn("users", "profile_photo");
    }

    private void migrateOidColumn(String tableName, String columnName) {
        try {
            String columnType = jdbcTemplate.queryForObject(
                    "SELECT data_type FROM information_schema.columns WHERE table_schema = 'public' AND table_name = ? AND column_name = ?",
                    String.class,
                    tableName,
                    columnName
            );

            if ("oid".equalsIgnoreCase(columnType)) {
                jdbcTemplate.execute(
                        "ALTER TABLE " + tableName
                                + " ALTER COLUMN " + columnName
                                + " TYPE bytea USING lo_get(" + columnName + ")"
                );
            }
        } catch (Exception ignored) {
            // Migration is best-effort; Hibernate will map the bytea column going forward.
        }
    }
}
