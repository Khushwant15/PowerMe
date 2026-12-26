package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.PresenceResponse;
import com.powerme.powermebackend.dto.PresenceUpdateRequest;
import com.powerme.powermebackend.service.PresenceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/messages/presence")
public class PresenceController {

    private final PresenceService presenceService;

    public PresenceController(PresenceService presenceService) {
        this.presenceService = presenceService;
    }

    @PostMapping
    public ResponseEntity<Void> update(
            @RequestBody(required = false) PresenceUpdateRequest request,
            Authentication authentication
    ) {
        presenceService.update(authentication.getName(), request);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{userId}")
    public PresenceResponse get(@PathVariable Long userId, Authentication authentication) {
        return presenceService.get(userId, authentication.getName());
    }
}
