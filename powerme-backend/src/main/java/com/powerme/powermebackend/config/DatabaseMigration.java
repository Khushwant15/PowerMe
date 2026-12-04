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
        jdbcTemplate.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_photo oid");
        jdbcTemplate.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_photo_type varchar(255)");
        jdbcTemplate.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS bio text");
    }
}
