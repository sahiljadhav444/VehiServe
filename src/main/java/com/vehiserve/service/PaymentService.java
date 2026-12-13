package com.vehiserve.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import com.vehiserve.dto.PaymentDtos.*;
import com.vehiserve.entity.Booking;
import com.vehiserve.entity.User;
import com.vehiserve.exception.ApiException;
import com.vehiserve.repository.BookingRepository;
import com.vehiserve.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    @Value("${razorpay.key-id}")
    private String keyId;

    @Value("${razorpay.key-secret}")
    private String keySecret;

    @Value("${razorpay.webhook-secret:}")
    private String webhookSecret;

    private final BookingRepository bookingRepo;
    private final UserRepository userRepo;

    private RazorpayClient getClient() throws RazorpayException {
        return new RazorpayClient(keyId, keySecret);
    }

    private int calculateTotal(Booking booking) {
        int basePrice = booking.getBasePrice() != null ? booking.getBasePrice() : 999;
        int gst = (int) Math.round(basePrice * 0.18);
        return basePrice + gst;
    }

    @Transactional
    public OrderResponse createOrder(Long bookingId, String userEmail) {
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> ApiException.notFound("User not found"));

        Booking booking = bookingRepo.findById(bookingId)
                .orElseThrow(() -> ApiException.notFound("Booking not found"));

        if (!booking.getUser().getId().equals(user.getId())) {
            throw ApiException.forbidden("You are not authorized to pay for this booking");
        }

        if ("paid".equalsIgnoreCase(booking.getPaymentStatus())) {
            throw ApiException.badRequest("This booking has already been paid for.");
        }

        if ("Cancelled".equalsIgnoreCase(booking.getStatus()) || "Rejected".equalsIgnoreCase(booking.getStatus())) {
            throw ApiException.badRequest("Cannot pay for a cancelled or rejected booking.");
        }

        int basePrice = booking.getBasePrice() != null ? booking.getBasePrice() : 999;
        int gst = (int) Math.round(basePrice * 0.18);
        int total = basePrice + gst;
        long amountInPaise = (long) total * 100L;

        try {
            RazorpayClient razorpay = getClient();
            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "rcpt_" + booking.getId() + "_" + System.currentTimeMillis());

            JSONObject notes = new JSONObject();
            notes.put("bookingId", String.valueOf(booking.getId()));
            notes.put("serviceName", booking.getServiceName() != null ? booking.getServiceName() : "Vehicle Service");
            notes.put("vehicleNumber", booking.getVehicleNumber() != null ? booking.getVehicleNumber() : "N/A");
            notes.put("customerEmail", user.getEmail());
            orderRequest.put("notes", notes);

            Order order = razorpay.orders.create(orderRequest);
            String orderId = order.get("id");

            booking.setRazorpayOrderId(orderId);
            booking.setTotalAmount(total);
            bookingRepo.save(booking);

            String serviceCenterName = booking.getServiceCenter() != null ? booking.getServiceCenter().getName() : "AutoCare Partner";

            return OrderResponse.builder()
                    .bookingId(booking.getId())
                    .razorpayOrderId(orderId)
                    .keyId(keyId)
                    .amount(amountInPaise)
                    .currency("INR")
                    .basePrice(basePrice)
                    .gst(gst)
                    .totalAmount(total)
                    .vehicleType(booking.getVehicleType())
                    .vehicleNumber(booking.getVehicleNumber())
                    .serviceName(booking.getServiceName())
                    .serviceCenterName(serviceCenterName)
                    .customerName(user.getName())
                    .customerEmail(user.getEmail())
                    .customerPhone(user.getPhone())
                    .build();

        } catch (RazorpayException e) {
            log.error("Failed to create Razorpay order for booking ID {}: {}", bookingId, e.getMessage(), e);
            throw ApiException.badRequest("Unable to initiate Razorpay order: " + e.getMessage());
        }
    }

    @Transactional
    public PaymentStatusResponse verifyPayment(VerifyPaymentRequest req, String userEmail) {
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> ApiException.notFound("User not found"));

        Booking booking = bookingRepo.findById(req.getBookingId())
                .orElseThrow(() -> ApiException.notFound("Booking not found"));

        if (!booking.getUser().getId().equals(user.getId())) {
            throw ApiException.forbidden("You are not authorized to verify payment for this booking");
        }

        // Idempotency: if already marked paid with same payment ID
        if ("paid".equalsIgnoreCase(booking.getPaymentStatus())) {
            return PaymentStatusResponse.builder()
                    .success(true)
                    .message("Payment already verified.")
                    .bookingId(booking.getId())
                    .paymentStatus("paid")
                    .paymentMethod(booking.getPaymentMethod())
                    .razorpayPaymentId(booking.getRazorpayPaymentId())
                    .totalAmount(booking.getTotalAmount() != null ? booking.getTotalAmount() : calculateTotal(booking))
                    .build();
        }

        // Verify Razorpay signature
        try {
            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", req.getRazorpayOrderId());
            options.put("razorpay_payment_id", req.getRazorpayPaymentId());
            options.put("razorpay_signature", req.getRazorpaySignature());

            boolean isValid = Utils.verifyPaymentSignature(options, keySecret);
            if (!isValid) {
                log.warn("Payment signature verification failed for booking ID {}", booking.getId());
                throw ApiException.badRequest("Invalid payment signature. Payment verification failed.");
            }
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            log.error("Signature verification error for booking ID {}: {}", booking.getId(), e.getMessage());
            throw ApiException.badRequest("Signature verification failed: " + e.getMessage());
        }

        // Extract payment method from Razorpay API if possible
        String paymentMethod = req.getPaymentMethod();
        try {
            RazorpayClient razorpay = getClient();
            com.razorpay.Payment payment = razorpay.payments.fetch(req.getRazorpayPaymentId());
            if (payment != null && payment.has("method")) {
                String rzpMethod = payment.get("method");
                if (rzpMethod != null && !rzpMethod.isBlank()) {
                    paymentMethod = rzpMethod.toUpperCase();
                }
            }
        } catch (Exception ex) {
            log.warn("Could not fetch payment method from Razorpay: {}", ex.getMessage());
            if (paymentMethod == null || paymentMethod.isBlank()) {
                paymentMethod = "ONLINE";
            }
        }

        int total = booking.getTotalAmount() != null ? booking.getTotalAmount() : calculateTotal(booking);

        // Update booking: keep approval status intact!
        booking.setPaymentStatus("paid");
        booking.setPaymentMethod(paymentMethod);
        booking.setRazorpayPaymentId(req.getRazorpayPaymentId());
        booking.setRazorpayOrderId(req.getRazorpayOrderId());
        booking.setTotalAmount(total);
        bookingRepo.save(booking);

        log.info("Payment verified successfully for booking ID {}. Amount: INR {}", booking.getId(), total);

        return PaymentStatusResponse.builder()
                .success(true)
                .message("Payment verified successfully.")
                .bookingId(booking.getId())
                .paymentStatus("paid")
                .paymentMethod(paymentMethod)
                .razorpayPaymentId(req.getRazorpayPaymentId())
                .totalAmount(total)
                .build();
    }

    @Transactional
    public void handleWebhook(String payload, String signature) {
        if (webhookSecret != null && !webhookSecret.isBlank() && signature != null) {
            try {
                boolean isValid = Utils.verifyWebhookSignature(payload, signature, webhookSecret);
                if (!isValid) {
                    log.warn("Invalid Razorpay webhook signature");
                    throw ApiException.badRequest("Invalid webhook signature");
                }
            } catch (Exception e) {
                log.error("Webhook signature check error: {}", e.getMessage());
                throw ApiException.badRequest("Webhook verification failed");
            }
        }

        try {
            JSONObject event = new JSONObject(payload);
            String eventType = event.optString("event");
            log.info("Received Razorpay webhook event: {}", eventType);

            if ("payment.captured".equals(eventType) || "order.paid".equals(eventType)) {
                JSONObject payloadObj = event.optJSONObject("payload");
                if (payloadObj != null) {
                    JSONObject paymentObj = payloadObj.optJSONObject("payment");
                    JSONObject entity = paymentObj != null ? paymentObj.optJSONObject("entity") : null;
                    if (entity != null) {
                        String orderId = entity.optString("order_id");
                        String paymentId = entity.optString("id");
                        String method = entity.optString("method");

                        // Find booking by order id
                        bookingRepo.findAll().stream()
                                .filter(b -> orderId.equals(b.getRazorpayOrderId()))
                                .findFirst()
                                .ifPresent(b -> {
                                    if (!"paid".equalsIgnoreCase(b.getPaymentStatus())) {
                                        b.setPaymentStatus("paid");
                                        b.setRazorpayPaymentId(paymentId);
                                        b.setPaymentMethod(method != null ? method.toUpperCase() : "ONLINE");
                                        bookingRepo.save(b);
                                        log.info("Reconciled booking {} via webhook", b.getId());
                                    }
                                });
                    }
                }
            } else if ("payment.failed".equals(eventType)) {
                JSONObject payloadObj = event.optJSONObject("payload");
                if (payloadObj != null) {
                    JSONObject paymentObj = payloadObj.optJSONObject("payment");
                    JSONObject entity = paymentObj != null ? paymentObj.optJSONObject("entity") : null;
                    if (entity != null) {
                        String orderId = entity.optString("order_id");
                        bookingRepo.findAll().stream()
                                .filter(b -> orderId.equals(b.getRazorpayOrderId()))
                                .findFirst()
                                .ifPresent(b -> {
                                    if (!"paid".equalsIgnoreCase(b.getPaymentStatus())) {
                                        b.setPaymentStatus("failed");
                                        bookingRepo.save(b);
                                        log.warn("Payment failed for booking {} via webhook", b.getId());
                                    }
                                });
                    }
                }
            }
        } catch (Exception e) {
            log.error("Error processing Razorpay webhook: {}", e.getMessage(), e);
        }
    }
}
