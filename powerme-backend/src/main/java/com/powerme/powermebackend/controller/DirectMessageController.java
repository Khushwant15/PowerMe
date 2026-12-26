package com.powerme.powermebackend.controller;

import com.powerme.powermebackend.dto.DirectMessageResponse;
import com.powerme.powermebackend.dto.MessageConversationResponse;
import com.powerme.powermebackend.dto.PagedResponse;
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
    public PagedResponse<MessageConversationResponse> getConversations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication authentication) {
        return messageService.getConversations(authentication.getName(), Math.max(0, page), Math.min(50, Math.max(1, size)));
    }

    @GetMapping("/with/{userId}")
    public PagedResponse<DirectMessageResponse> getConversation(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size,
            Authentication authentication) {
        return messageService.getConversation(userId, authentication.getName(), Math.max(0, page), Math.min(100, Math.max(1, size)));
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
