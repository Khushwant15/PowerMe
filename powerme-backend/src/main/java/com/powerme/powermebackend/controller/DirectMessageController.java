package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.DirectMessageResponse;
import com.powerme.powermebackend.dto.MessageConversationResponse;
import com.powerme.powermebackend.dto.SendMessageRequest;
import com.powerme.powermebackend.service.DirectMessageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class DirectMessageController {

    private final DirectMessageService messageService;

    public DirectMessageController(DirectMessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping("/conversations")
    public List<MessageConversationResponse> getConversations(Authentication authentication) {
        return messageService.getConversations(authentication.getName());
    }

    @GetMapping("/with/{userId}")
    public List<DirectMessageResponse> getConversation(
            @PathVariable Long userId, Authentication authentication) {
        return messageService.getConversation(userId, authentication.getName());
    }

    @PostMapping("/with/{userId}")
    public ResponseEntity<DirectMessageResponse> sendMessage(
            @PathVariable Long userId,
            @Valid @RequestBody SendMessageRequest request,
            Authentication authentication) {
        return new ResponseEntity<>(
                messageService.sendMessage(userId, request, authentication.getName()),
                HttpStatus.CREATED);
    }
}
