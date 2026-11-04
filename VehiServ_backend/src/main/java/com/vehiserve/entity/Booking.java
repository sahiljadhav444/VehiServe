package com.vehiserve.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "bookings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_center_id")
    private ServiceCenter serviceCenter;

    private String vehicleType;      // car | bike
    private String vehicleName;
    private String vehicleNumber;

    private String serviceId;        // e.g. "general", "oil"
    private String serviceName;

    /** Base price in INR (excl. GST). */
    private Integer basePrice;

    private String scheduledDate;
    private String scheduledTime;
    private String pickupAddress;

    private Boolean quickService;

    /** Pending, Accepted, Employee On The Way, Vehicle Picked Up, Service In Progress, Completed, Cancelled */
    @Column(nullable = false)
    private String status;

    private String paymentStatus;    // pending | paid
    private String paymentMethod;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private Integer totalAmount;

    private Integer rating;
    @Column(length = 2000)
    private String review;

    private String rejectedReason;

    private Instant completedAt;
    private Instant cancelledAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        this.createdAt = Instant.now();
        if (this.status == null) this.status = "Pending";
        if (this.paymentStatus == null) this.paymentStatus = "pending";
    }
}
