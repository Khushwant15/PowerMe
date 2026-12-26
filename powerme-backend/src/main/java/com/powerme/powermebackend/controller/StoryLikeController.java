package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.StoryLikeResponse;
import com.powerme.powermebackend.service.StoryService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/stories/{storyId}/likes")
public class StoryLikeController {

    private final StoryService storyService;

    public StoryLikeController(StoryService storyService) {
        this.storyService = storyService;
    }

    @PostMapping
    public StoryLikeResponse likeStory(
            @PathVariable Long storyId,
            Authentication authentication
    ) {
        return storyService.likeStory(storyId, authentication.getName());
    }

    @DeleteMapping
    public StoryLikeResponse unlikeStory(
            @PathVariable Long storyId,
            Authentication authentication
    ) {
        return storyService.unlikeStory(storyId, authentication.getName());
    }
}
