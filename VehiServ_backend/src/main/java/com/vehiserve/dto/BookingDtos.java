package com.vehiserve.dto;

import lombok.*;

import java.time.Instant;

public class BookingDtos {

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class BookingRequest {
        private Long serviceCenterId;
        private String vehicleType;
        private String vehicleName;
        private String vehicleNumber;
        private String serviceId;
        private String serviceName;
        private Integer basePrice;
        private String scheduledDate;
        private String scheduledTime;
        private String pickupAddress;
        private Boolean quickService;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class BookingResponse {
        private Long id;
        private Long serviceCenterId;
        private String serviceCenterName;
        private String serviceCenterPhone;
        private String customerName;
        private String customerPhone;
        private String customerEmail;
        private String vehicleType;
        private String vehicleName;
        private String vehicleNumber;
        private String serviceId;
        private String serviceName;
        private Integer basePrice;
        private String scheduledDate;
        private String scheduledTime;
        private String pickupAddress;
        private Boolean quickService;
        private String status;
        private String paymentStatus;
        private String paymentMethod;
        private String razorpayOrderId;
        private String razorpayPaymentId;
        private Integer totalAmount;
        private Integer rating;
        private String review;
        private String rejectedReason;
        private Instant createdAt;
        private Instant completedAt;
        private Instant cancelledAt;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class StatusUpdateRequest {
        private String status;
        private String reason;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class RatingRequest {
        private Integer rating;
        private String review;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class PaymentRequest {
        private String method;
    }
}
