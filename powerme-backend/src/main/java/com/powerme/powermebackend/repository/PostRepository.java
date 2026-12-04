package com.powerme.powermebackend.repository;

import com.powerme.powermebackend.entity.Post;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PostRepository extends JpaRepository<Post, Long> {

    long countByUserId(Long userId);
}