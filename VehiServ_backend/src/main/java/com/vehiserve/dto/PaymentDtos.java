package com.vehiserve.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class PaymentDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderResponse {
        private Long bookingId;
        private String razorpayOrderId;
        private String keyId;
        private Long amount; // in paise
        private String currency;
        private Integer basePrice;
        private Integer gst;
        private Integer totalAmount;
        private String vehicleType;
        private String vehicleNumber;
        private String serviceName;
        private String serviceCenterName;
        private String customerName;
        private String customerEmail;
        private String customerPhone;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VerifyPaymentRequest {
        private Long bookingId;
        private String razorpayOrderId;
        private String razorpayPaymentId;
        private String razorpaySignature;
        private String paymentMethod;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PaymentStatusResponse {
        private boolean success;
        private String message;
        private Long bookingId;
        private String paymentStatus;
        private String paymentMethod;
        private String razorpayPaymentId;
        private Integer totalAmount;
    }
}
