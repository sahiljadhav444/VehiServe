package com.vehiserve.controller;

import com.vehiserve.dto.BookingDtos.*;
import com.vehiserve.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    public ResponseEntity<BookingResponse> create(@AuthenticationPrincipal UserDetails user,
                                                  @RequestBody BookingRequest req) {
        return ResponseEntity.ok(bookingService.create(user.getUsername(), req));
    }

    @GetMapping("/me")
    public ResponseEntity<List<BookingResponse>> mine(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(bookingService.myBookings(user.getUsername()));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<BookingResponse> cancel(@AuthenticationPrincipal UserDetails user,
                                                  @PathVariable Long id) {
        return ResponseEntity.ok(bookingService.cancel(id, user.getUsername()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal UserDetails user,
                                       @PathVariable Long id) {
        bookingService.delete(id, user.getUsername());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/rating")
    public ResponseEntity<BookingResponse> rate(@AuthenticationPrincipal UserDetails user,
                                                @PathVariable Long id,
                                                @RequestBody RatingRequest req) {
        return ResponseEntity.ok(bookingService.rate(id, user.getUsername(), req));
    }

    @PutMapping("/{id}/payment")
    public ResponseEntity<BookingResponse> pay(@AuthenticationPrincipal UserDetails user,
                                               @PathVariable Long id,
                                               @RequestBody PaymentRequest req) {
        return ResponseEntity.ok(bookingService.pay(id, user.getUsername(), req));
    }
}
