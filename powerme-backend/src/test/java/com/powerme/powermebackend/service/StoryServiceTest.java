package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.StoryResponse;
import com.powerme.powermebackend.dto.StoryViewerResponse;
import com.powerme.powermebackend.entity.Story;
import com.powerme.powermebackend.entity.StoryView;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.StoryLikeRepository;
import com.powerme.powermebackend.repository.StoryRepository;
import com.powerme.powermebackend.repository.StoryViewRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StoryServiceTest {

    @Mock
    private StoryRepository storyRepository;

    @Mock
    private StoryViewRepository storyViewRepository;

    @Mock
    private StoryLikeRepository storyLikeRepository;

    @Mock
    private UserRepository userRepository;

    private StoryService storyService;

    private User owner;
    private User watcher;
    private Story activeStory;

    @BeforeEach
    void setUp() {
        storyService = new StoryService(storyRepository, storyLikeRepository, storyViewRepository, userRepository);

        owner = User.builder()
                .id(1L)
                .username("alex")
                .fullName("Alex Lifter")
                .email("alex@example.com")
                .password("hashed")
                .build();

        watcher = User.builder()
                .id(2L)
                .username("sam")
                .fullName("Sam Squat")
                .email("sam@example.com")
                .password("hashed")
                .build();

        LocalDateTime now = LocalDateTime.now();
        activeStory = new Story(owner, now.minusMinutes(10), now.plusHours(23), new byte[]{1, 2, 3}, "image/png");
        ReflectionTestUtils.setField(activeStory, "id", 10L);
    }

    @Test
    void recordViewSavesViewerWhenWatchedByAnotherUser() {
        when(storyRepository.findById(10L)).thenReturn(Optional.of(activeStory));
        when(userRepository.findByEmail("sam@example.com")).thenReturn(Optional.of(watcher));
        when(storyViewRepository.existsByStoryIdAndViewerId(10L, 2L)).thenReturn(false);

        storyService.recordView(10L, "sam@example.com");

        verify(storyViewRepository).save(any(StoryView.class));
    }

    @Test
    void recordViewSkipsOwnerAndDuplicateViews() {
        when(storyRepository.findById(10L)).thenReturn(Optional.of(activeStory));
        when(userRepository.findByEmail("alex@example.com")).thenReturn(Optional.of(owner));

        storyService.recordView(10L, "alex@example.com");
        verify(storyViewRepository, never()).save(any());

        when(userRepository.findByEmail("sam@example.com")).thenReturn(Optional.of(watcher));
        when(storyViewRepository.existsByStoryIdAndViewerId(10L, 2L)).thenReturn(true);

        storyService.recordView(10L, "sam@example.com");
        verify(storyViewRepository, never()).save(any());
    }

    @Test
    void getStoryViewersReturnsViewersForOwnerAndRejectsNonOwner() {
        LocalDateTime viewedAt = LocalDateTime.now().minusMinutes(2);
        StoryView view = new StoryView(activeStory, watcher, viewedAt);

        when(storyRepository.findById(10L)).thenReturn(Optional.of(activeStory));
        when(userRepository.findByEmail("alex@example.com")).thenReturn(Optional.of(owner));
        when(storyViewRepository.findAllByStoryIdOrderByViewedAtDesc(10L)).thenReturn(List.of(view));

        List<StoryViewerResponse> viewers = storyService.getStoryViewers(10L, "alex@example.com");
        assertEquals(1, viewers.size());
        assertEquals("sam", viewers.get(0).username());
        assertEquals("Sam Squat", viewers.get(0).fullName());
        assertEquals(viewedAt, viewers.get(0).viewedAt());

        when(userRepository.findByEmail("sam@example.com")).thenReturn(Optional.of(watcher));
        ResponseStatusException forbidden = assertThrows(
                ResponseStatusException.class,
                () -> storyService.getStoryViewers(10L, "sam@example.com")
        );
        assertEquals(HttpStatus.FORBIDDEN, forbidden.getStatusCode());
    }

    @Test
    void getActiveStoriesIncludesOwnershipAndViewCountOnlyForOwner() {
        when(userRepository.findByEmail("alex@example.com")).thenReturn(Optional.of(owner));
        when(storyRepository.findActiveStories(any()))
                .thenReturn(List.of(activeStory));
        when(storyViewRepository.countByStoryId(10L)).thenReturn(3L);

        List<StoryResponse> ownerStories = storyService.getActiveStories("alex@example.com");
        assertEquals(1, ownerStories.size());
        assertTrue(ownerStories.get(0).owned());
        assertEquals(3L, ownerStories.get(0).viewCount());

        when(userRepository.findByEmail("sam@example.com")).thenReturn(Optional.of(watcher));
        when(storyViewRepository.existsByStoryIdAndViewerId(10L, 2L)).thenReturn(true);

        List<StoryResponse> watcherStories = storyService.getActiveStories("sam@example.com");
        assertFalse(watcherStories.get(0).owned());
        assertEquals(0L, watcherStories.get(0).viewCount());
        assertTrue(watcherStories.get(0).viewed());
    }

    @Test
    void deleteStoryRemovesViewsAndStoryForOwnerOnly() {
        when(storyRepository.findById(10L)).thenReturn(Optional.of(activeStory));
        when(userRepository.findByEmail("sam@example.com")).thenReturn(Optional.of(watcher));

        ResponseStatusException forbidden = assertThrows(
                ResponseStatusException.class,
                () -> storyService.deleteStory(10L, "sam@example.com")
        );
        assertEquals(HttpStatus.FORBIDDEN, forbidden.getStatusCode());
        verify(storyRepository, never()).delete(any());

        when(userRepository.findByEmail("alex@example.com")).thenReturn(Optional.of(owner));
        storyService.deleteStory(10L, "alex@example.com");

        verify(storyViewRepository).deleteByStoryId(10L);
        verify(storyRepository).delete(activeStory);
    }
}
