package com.powerme.powermebackend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class OtpDeliveryService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    public OtpDeliveryService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendEmailOtp(String email, String otp) {
        if (mailUsername == null || mailUsername.isBlank()) {
            throw new IllegalStateException("GMAIL_USERNAME is not configured");
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailUsername);
        message.setTo(email);
        message.setSubject("PowerMe account verification code");
        message.setText("Your PowerMe email verification code is: " + otp
                + "\n\nThis code expires in 10 minutes.");
        try {
            mailSender.send(message);
        } catch (org.springframework.mail.MailAuthenticationException ex) {
            throw new IllegalStateException(
                    "Gmail rejected the SMTP credentials. Enable 2-Step Verification and use a 16-character Gmail App Password",
                    ex
            );
        } catch (org.springframework.mail.MailException ex) {
            throw new IllegalStateException("Email OTP could not be sent: " + ex.getMessage(), ex);
        }
    }
}
