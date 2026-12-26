package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.CallSignalRequest;
import com.powerme.powermebackend.dto.CallSignalResponse;
import com.powerme.powermebackend.entity.CallSignal;
import com.powerme.powermebackend.entity.User;
import com.powerme.powermebackend.repository.CallSignalRepository;
import com.powerme.powermebackend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
public class CallSignalService {

    private static final Set<String> SIGNAL_TYPES = Set.of("OFFER", "ANSWER", "ICE", "END", "DECLINE");
    private final CallSignalRepository signalRepository;
    private final UserRepository userRepository;

    public CallSignalService(CallSignalRepository signalRepository, UserRepository userRepository) {
        this.signalRepository = signalRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void send(String email, CallSignalRequest request) {
        User sender = getUser(email);
        if (request == null || request.toUserId() == null || request.toUserId().equals(sender.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose another profile for the call.");
        }
        if (request.callId() == null || !request.callId().matches("[A-Za-z0-9-]{8,64}")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid call session.");
        }
        String type = request.type() == null ? "" : request.type().trim().toUpperCase();
        if (!SIGNAL_TYPES.contains(type)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid call signal.");
        }
        String payload = request.payload();
        if (payload != null && payload.length() > 40_000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Call signal is too large.");
        }
        if (("OFFER".equals(type) || "ANSWER".equals(type) || "ICE".equals(type))
                && (payload == null || payload.isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Call signal data is missing.");
        }

        User recipient = userRepository.findById(request.toUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found."));
        signalRepository.save(new CallSignal(request.callId(), sender, recipient, type, payload, LocalDateTime.now()));
    }

    @Transactional(readOnly = true)
    public List<CallSignalResponse> poll(String email, Long afterId) {
        User user = getUser(email);
        long cursor = Math.max(0, afterId == null ? 0 : afterId);
        return signalRepository.findTop100ByRecipientIdAndIdGreaterThanAndCreatedAtAfterOrderByIdAsc(
                        user.getId(), cursor, LocalDateTime.now().minusMinutes(2))
                .stream()
                .map(signal -> new CallSignalResponse(
                        signal.getId(), signal.getCallId(), signal.getSender().getId(),
                        signal.getSender().getUsername(), signal.getType(), signal.getPayload(), signal.getCreatedAt()))
                .toList();
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in to use calls."));
    }
}
