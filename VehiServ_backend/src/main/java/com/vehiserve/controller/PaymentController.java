package com.vehiserve.controller;

import com.vehiserve.dto.PaymentDtos.*;
import com.vehiserve.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create-order/{bookingId}")
    public ResponseEntity<OrderResponse> createOrder(@AuthenticationPrincipal UserDetails user,
                                                    @PathVariable Long bookingId) {
        return ResponseEntity.ok(paymentService.createOrder(bookingId, user.getUsername()));
    }

    @PostMapping("/verify")
    public ResponseEntity<PaymentStatusResponse> verifyPayment(@AuthenticationPrincipal UserDetails user,
                                                               @RequestBody VerifyPaymentRequest req) {
        return ResponseEntity.ok(paymentService.verifyPayment(req, user.getUsername()));
    }

    @PostMapping("/webhook")
    public ResponseEntity<String> webhook(@RequestBody String payload,
                                          @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature) {
        paymentService.handleWebhook(payload, signature);
        return ResponseEntity.ok("Webhook processed");
    }
}
