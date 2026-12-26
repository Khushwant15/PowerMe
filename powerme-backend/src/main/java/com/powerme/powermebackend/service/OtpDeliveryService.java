package com.powerme.powermebackend.service;

import com.powerme.powermebackend.dto.OtpDeliveryResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.task.TaskExecutor;
import org.springframework.core.task.TaskRejectedException;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpDeliveryService {

    private static final Logger logger = LoggerFactory.getLogger(OtpDeliveryService.class);
    private static final long STATUS_RETENTION_SECONDS = 30 * 60;

    private final JavaMailSender mailSender;
    private final TaskExecutor otpMailExecutor;
    private final ConcurrentHashMap<String, DeliveryStatus> deliveryStatuses = new ConcurrentHashMap<>();

    @Value("${spring.mail.username:}")
    private String mailUsername;

    public OtpDeliveryService(
            JavaMailSender mailSender,
            @Qualifier("otpMailExecutor") TaskExecutor otpMailExecutor) {
        this.mailSender = mailSender;
        this.otpMailExecutor = otpMailExecutor;
    }

    public OtpDeliveryResponse sendEmailOtp(String email, String otp) {
        return sendEmailOtp(
                email,
                otp,
                "PowerMe account verification code",
                "verification code",
                5
        );
    }

    public OtpDeliveryResponse sendPasswordResetOtp(String email, String otp) {
        return sendEmailOtp(
                email,
                otp,
                "PowerMe password reset code",
                "password reset code",
                10
        );
    }

    private OtpDeliveryResponse sendEmailOtp(
            String email,
            String otp,
            String subject,
            String codeDescription,
            int expiresInMinutes
    ) {
        removeExpiredStatuses();
        String deliveryId = UUID.randomUUID().toString();
        if (mailUsername == null || mailUsername.isBlank()) {
            return setStatus(deliveryId, "FAILED", "Email delivery is unavailable because Gmail is not configured.");
        }

        setStatus(deliveryId, "SENDING", "Sending the code to your email.");
        try {
            otpMailExecutor.execute(() -> deliverEmailOtp(
                    deliveryId,
                    email,
                    otp,
                    subject,
                    codeDescription,
                    expiresInMinutes
            ));
        } catch (TaskRejectedException exception) {
            logger.error("OTP email could not be queued because the mail executor rejected the task.");
            return setStatus(deliveryId, "FAILED", "Email delivery is busy. Please try again shortly.");
        }
        return getStatusResponse(deliveryId);
    }

    public OtpDeliveryResponse getDeliveryStatus(String deliveryId) {
        removeExpiredStatuses();
        return getStatusResponse(deliveryId);
    }

    public String deliveryState(String deliveryId) {
        DeliveryStatus status = deliveryStatuses.get(deliveryId);
        return status == null ? "UNKNOWN" : status.status();
    }

    private void deliverEmailOtp(
            String deliveryId,
            String email,
            String otp,
            String subject,
            String codeDescription,
            int expiresInMinutes
    ) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailUsername);
        message.setTo(email);
        message.setSubject(subject);
        message.setText("Your PowerMe " + codeDescription + " is: " + otp
                + "\n\nThis code expires in " + expiresInMinutes + " minutes.");
        try {
            mailSender.send(message);
            setStatus(deliveryId, "SENT", "Email sent. Check your inbox and spam folder.");
        } catch (MailAuthenticationException exception) {
            logger.error("OTP email delivery failed: the SMTP server rejected the configured credentials.");
            setStatus(deliveryId, "FAILED", "Email delivery failed because the mail service rejected its credentials. Please contact support.");
        } catch (MailException exception) {
            logger.error("OTP email delivery failed with a mail service error: {}", exception.getClass().getSimpleName());
            setStatus(deliveryId, "FAILED", "Email delivery failed. Check the email address and try again.");
        } catch (RuntimeException exception) {
            logger.error("OTP email delivery failed with an unexpected error: {}", exception.getClass().getSimpleName());
            setStatus(deliveryId, "FAILED", "Email delivery failed. Please try again.");
        }
    }

    private OtpDeliveryResponse getStatusResponse(String deliveryId) {
        DeliveryStatus status = deliveryStatuses.get(deliveryId);
        if (status == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Email delivery status expired. Request a new code.");
        }
        return new OtpDeliveryResponse(deliveryId, status.status(), status.message());
    }

    private OtpDeliveryResponse setStatus(String deliveryId, String status, String message) {
        deliveryStatuses.put(deliveryId, new DeliveryStatus(status, message, Instant.now()));
        return new OtpDeliveryResponse(deliveryId, status, message);
    }

    private void removeExpiredStatuses() {
        Instant expiry = Instant.now().minusSeconds(STATUS_RETENTION_SECONDS);
        deliveryStatuses.entrySet().removeIf(entry -> entry.getValue().updatedAt().isBefore(expiry));
    }

    private record DeliveryStatus(String status, String message, Instant updatedAt) {
    }
}
