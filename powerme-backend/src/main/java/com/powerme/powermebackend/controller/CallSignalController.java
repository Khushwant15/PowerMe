package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.CallSignalRequest;
import com.powerme.powermebackend.dto.CallSignalResponse;
import com.powerme.powermebackend.service.CallSignalService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/messages/calls/signals")
public class CallSignalController {

    private final CallSignalService signalService;

    public CallSignalController(CallSignalService signalService) {
        this.signalService = signalService;
    }

    @PostMapping
    public ResponseEntity<Void> send(@RequestBody CallSignalRequest request, Authentication authentication) {
        signalService.send(authentication.getName(), request);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public List<CallSignalResponse> poll(
            @RequestParam(defaultValue = "0") Long afterId,
            Authentication authentication
    ) {
        return signalService.poll(authentication.getName(), afterId);
    }
}
