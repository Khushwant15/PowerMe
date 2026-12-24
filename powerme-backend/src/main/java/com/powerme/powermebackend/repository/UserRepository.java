package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.List;

public interface UserRepository extends JpaRepository<User, Long> {

    boolean existsByEmail(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByUsername(String username);

    boolean existsByUsernameIgnoreCase(String username);

    boolean existsByPhoneNumber(String phoneNumber);

    @Query(value = "SELECT EXISTS (SELECT 1 FROM users WHERE regexp_replace(phone_number, '[^0-9]', '', 'g') = :digits)", nativeQuery = true)
    boolean existsByNormalizedPhoneNumber(@Param("digits") String digits);

    Optional<User> findByEmail(String email);

    Optional<User> findByUsername(String username);

    Optional<User> findByUsernameIgnoreCase(String username);

    Optional<User> findByPhoneNumber(String phoneNumber);

    List<User> findTop12ByUsernameContainingIgnoreCaseOrFullNameContainingIgnoreCase(String username, String fullName);
}
