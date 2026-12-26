package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.PowerliftingProfileRequest;
import com.powerme.powermebackend.dto.PowerliftingProfileResponse;
import com.powerme.powermebackend.dto.CoachingPlanRequest;
import com.powerme.powermebackend.service.CourseService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping("/powerlifting")
    public ResponseEntity<PowerliftingProfileResponse> getPowerliftingProfile(Authentication authentication) {
        return courseService.getPowerliftingProfile(authentication.getName())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PutMapping("/powerlifting")
    public ResponseEntity<PowerliftingProfileResponse> savePowerliftingProfile(
            @Valid @RequestBody PowerliftingProfileRequest request,
            Authentication authentication
    ) {
        PowerliftingProfileResponse response = courseService.savePowerliftingProfile(request, authentication.getName());
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/powerlifting/coaching")
    public ResponseEntity<PowerliftingProfileResponse> saveCoachingPlan(
            @RequestBody CoachingPlanRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(courseService.saveCoachingPlan(request.plan(), authentication.getName()));
    }
}
