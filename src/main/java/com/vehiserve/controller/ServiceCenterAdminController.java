package com.vehiserve.controller;

import com.vehiserve.dto.BookingDtos.*;
import com.vehiserve.entity.User;
import com.vehiserve.exception.ApiException;
import com.vehiserve.repository.UserRepository;
import com.vehiserve.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/service-center")
@RequiredArgsConstructor
public class ServiceCenterAdminController {

    private final BookingService bookingService;
    private final UserRepository userRepository;

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingResponse>> myCentreBookings(@AuthenticationPrincipal UserDetails principal) {
        User u = userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> ApiException.notFound("User not found"));
        return ResponseEntity.ok(bookingService.forServiceCenter(u.getCentreId()));
    }

    @PutMapping("/bookings/{id}/status")
    public ResponseEntity<BookingResponse> updateStatus(@AuthenticationPrincipal UserDetails principal,
                                                        @PathVariable Long id,
                                                        @RequestBody StatusUpdateRequest req) {
        User u = userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> ApiException.notFound("User not found"));
        return ResponseEntity.ok(bookingService.updateStatus(id, u.getCentreId(), req.getStatus(), req.getReason()));
    }
}
