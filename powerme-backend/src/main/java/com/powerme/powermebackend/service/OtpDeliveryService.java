package com.powerme.powermebackend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.core.task.TaskExecutor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class OtpDeliveryService {

    private static final Logger logger = LoggerFactory.getLogger(OtpDeliveryService.class);

    private final JavaMailSender mailSender;
    private final TaskExecutor otpMailExecutor;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    public OtpDeliveryService(
            JavaMailSender mailSender,
            @Qualifier("otpMailExecutor") TaskExecutor otpMailExecutor
    ) {
        this.mailSender = mailSender;
        this.otpMailExecutor = otpMailExecutor;
    }

    public void sendEmailOtp(String email, String otp) {
        if (mailUsername == null || mailUsername.isBlank()) {
            throw new IllegalStateException("GMAIL_USERNAME is not configured");
        }

        otpMailExecutor.execute(() -> deliverEmailOtp(email, otp));
    }

    private void deliverEmailOtp(String email, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailUsername);
        message.setTo(email);
        message.setSubject("PowerMe account verification code");
        message.setText("Your PowerMe email verification code is: " + otp
                + "\n\nThis code expires in 5 minutes.");
        try {
            mailSender.send(message);
        } catch (org.springframework.mail.MailAuthenticationException ex) {
            logger.error("Email OTP delivery failed because Gmail rejected the SMTP credentials.", ex);
        } catch (org.springframework.mail.MailException ex) {
            logger.error("Email OTP delivery failed.", ex);
        }
    }
}
