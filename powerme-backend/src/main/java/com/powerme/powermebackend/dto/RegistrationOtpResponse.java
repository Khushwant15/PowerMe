package com.powerme.powermebackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class RegistrationOtpResponse {
    private String message;
    private String email;
    private String phoneNumber;
    private String demoEmailOtp;
    private String demoPhoneOtp;
    private int expiresInSeconds;
    private int resendAfterSeconds;
    private String deliveryId;
    private String deliveryStatus;
    private String deliveryMessage;
}
