package com.vehiserve.service;

import com.vehiserve.dto.BookingDtos.*;
import com.vehiserve.entity.Booking;
import com.vehiserve.entity.ServiceCenter;
import com.vehiserve.entity.User;
import com.vehiserve.exception.ApiException;
import com.vehiserve.repository.BookingRepository;
import com.vehiserve.repository.ServiceCenterRepository;
import com.vehiserve.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class BookingService {

    private static final Set<String> ALLOWED_STATUSES = Set.of(
            "Pending", "Accepted", "On the Way", "Completed", "Cancelled", "Rejected"
    );

    private final BookingRepository bookingRepo;
    private final UserRepository userRepo;
    private final ServiceCenterRepository scRepo;

    @Transactional
    public BookingResponse create(String userEmail, BookingRequest req) {
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> ApiException.notFound("User not found"));
        ServiceCenter sc = req.getServiceCenterId() == null ? null :
                scRepo.findById(req.getServiceCenterId())
                        .orElseThrow(() -> ApiException.notFound("Service centre not found"));

        Booking b = Booking.builder()
                .user(user)
                .serviceCenter(sc)
                .vehicleType(req.getVehicleType())
                .vehicleName(req.getVehicleName())
                .vehicleNumber(req.getVehicleNumber())
                .serviceId(req.getServiceId())
                .serviceName(req.getServiceName())
                .basePrice(req.getBasePrice())
                .scheduledDate(req.getScheduledDate())
                .scheduledTime(req.getScheduledTime())
                .pickupAddress(req.getPickupAddress())
                .quickService(Boolean.TRUE.equals(req.getQuickService()))
                .status("Pending")
                .paymentStatus("pending")
                .build();
        bookingRepo.save(b);
        return toResponse(b);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> myBookings(String userEmail) {
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> ApiException.notFound("User not found"));
        return bookingRepo.findAllByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    /** Provider isolation: only bookings assigned to this SC user's centre. */
    @Transactional(readOnly = true)
    public List<BookingResponse> forServiceCenter(Long centreId) {
        if (centreId == null) throw ApiException.forbidden("No centre bound to this account");
        return bookingRepo.findAllByServiceCenterIdOrderByCreatedAtDesc(centreId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public BookingResponse cancel(Long id, String userEmail) {
        Booking b = bookingRepo.findById(id).orElseThrow(() -> ApiException.notFound("Booking not found"));
        if (!b.getUser().getEmail().equalsIgnoreCase(userEmail))
            throw ApiException.forbidden("Not your booking");
        if (Duration.between(b.getCreatedAt(), Instant.now()).toMinutes() > 5)
            throw ApiException.badRequest("Cancellation window (5 min) has expired");
        b.setStatus("Cancelled");
        b.setCancelledAt(Instant.now());
        return toResponse(b);
    }

    @Transactional
    public BookingResponse updateStatus(Long id, Long centreId, String status, String reason) {
        if (!ALLOWED_STATUSES.contains(status)) throw ApiException.badRequest("Invalid status");
        Booking b = bookingRepo.findById(id).orElseThrow(() -> ApiException.notFound("Booking not found"));
        if (b.getServiceCenter() == null || !b.getServiceCenter().getId().equals(centreId))
            throw ApiException.forbidden("Booking is not assigned to your centre");
        b.setStatus(status);
        if ("Completed".equals(status)) b.setCompletedAt(Instant.now());
        if ("Rejected".equals(status)) b.setRejectedReason(reason == null ? "Booking rejected by service centre." : reason);
        if ("Cancelled".equals(status)) b.setCancelledAt(Instant.now());
        return toResponse(b);
    }

    /** Users may remove their own finished bookings from their history. */
    @Transactional
    public void delete(Long id, String userEmail) {
        Booking b = bookingRepo.findById(id).orElseThrow(() -> ApiException.notFound("Booking not found"));
        if (!b.getUser().getEmail().equalsIgnoreCase(userEmail))
            throw ApiException.forbidden("Not your booking");
        if (!Set.of("Completed", "Cancelled", "Rejected").contains(b.getStatus()))
            throw ApiException.badRequest("Only finished bookings can be deleted");
        bookingRepo.delete(b);
    }

    @Transactional
    public BookingResponse rate(Long id, String userEmail, RatingRequest req) {
        Booking b = bookingRepo.findById(id).orElseThrow(() -> ApiException.notFound("Booking not found"));
        if (!b.getUser().getEmail().equalsIgnoreCase(userEmail))
            throw ApiException.forbidden("Not your booking");
        if (!"Completed".equals(b.getStatus()))
            throw ApiException.badRequest("Only completed services can be rated");
        if (req.getRating() == null || req.getRating() < 1 || req.getRating() > 5)
            throw ApiException.badRequest("Rating must be 1..5");
        b.setRating(req.getRating());
        b.setReview(req.getReview());
        return toResponse(b);
    }

    @Transactional
    public BookingResponse pay(Long id, String userEmail, PaymentRequest req) {
        Booking b = bookingRepo.findById(id).orElseThrow(() -> ApiException.notFound("Booking not found"));
        if (!b.getUser().getEmail().equalsIgnoreCase(userEmail))
            throw ApiException.forbidden("Not your booking");
        if ("Cancelled".equals(b.getStatus()) || "Rejected".equals(b.getStatus()))
            throw ApiException.badRequest("Cannot pay for a cancelled or rejected booking");
        b.setPaymentStatus("paid");
        b.setPaymentMethod(req.getMethod());
        return toResponse(b);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> all() {
        return bookingRepo.findAll().stream().map(this::toResponse).toList();
    }

    private BookingResponse toResponse(Booking b) {
        return BookingResponse.builder()
                .id(b.getId())
                .serviceCenterId(b.getServiceCenter() == null ? null : b.getServiceCenter().getId())
                .serviceCenterName(b.getServiceCenter() == null ? null : b.getServiceCenter().getName())
                .serviceCenterPhone(b.getServiceCenter() == null ? null : b.getServiceCenter().getPhone())
                .customerName(b.getUser() == null ? null : b.getUser().getName())
                .customerPhone(b.getUser() == null ? null : b.getUser().getPhone())
                .customerEmail(b.getUser() == null ? null : b.getUser().getEmail())
                .vehicleType(b.getVehicleType())
                .vehicleName(b.getVehicleName())
                .vehicleNumber(b.getVehicleNumber())
                .serviceId(b.getServiceId())
                .serviceName(b.getServiceName())
                .basePrice(b.getBasePrice())
                .scheduledDate(b.getScheduledDate())
                .scheduledTime(b.getScheduledTime())
                .pickupAddress(b.getPickupAddress())
                .quickService(b.getQuickService())
                .status(b.getStatus())
                .paymentStatus(b.getPaymentStatus())
                .paymentMethod(b.getPaymentMethod())
                .razorpayOrderId(b.getRazorpayOrderId())
                .razorpayPaymentId(b.getRazorpayPaymentId())
                .totalAmount(b.getTotalAmount())
                .rating(b.getRating())
                .review(b.getReview())
                .rejectedReason(b.getRejectedReason())
                .createdAt(b.getCreatedAt())
                .completedAt(b.getCompletedAt())
                .cancelledAt(b.getCancelledAt())
                .build();
    }
}
