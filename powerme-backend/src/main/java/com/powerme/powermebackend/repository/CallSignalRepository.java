package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.CallSignal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface CallSignalRepository extends JpaRepository<CallSignal, Long> {
    List<CallSignal> findTop100ByRecipientIdAndIdGreaterThanAndCreatedAtAfterOrderByIdAsc(
            Long recipientId,
            Long afterId,
            LocalDateTime createdAfter
    );
}
