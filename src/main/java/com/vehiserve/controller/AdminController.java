package com.vehiserve.controller;

import com.vehiserve.dto.AuthDtos.UserDto;
import com.vehiserve.dto.BookingDtos.BookingResponse;
import com.vehiserve.dto.ServiceCenterDtos.*;
import com.vehiserve.entity.User;
import com.vehiserve.repository.BookingRepository;
import com.vehiserve.repository.ServiceCenterRepository;
import com.vehiserve.repository.UserRepository;
import com.vehiserve.service.BookingService;
import com.vehiserve.service.ServiceCenterService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final ServiceCenterRepository serviceCenterRepository;
    private final BookingRepository bookingRepository;
    private final BookingService bookingService;
    private final ServiceCenterService serviceCenterService;

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> users() {
        List<UserDto> out = userRepository.findAll().stream().map(u -> UserDto.builder()
                .id(u.getId()).name(u.getName()).email(u.getEmail())
                .role(u.getRole().name()).centreId(u.getCentreId()).build()).toList();
        return ResponseEntity.ok(out);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingResponse>> allBookings() {
        return ResponseEntity.ok(bookingService.all());
    }

    @GetMapping("/service-center-registrations")
    public ResponseEntity<List<ServiceCenterDto>> pendingRegistrations(
            @RequestParam(defaultValue = "pending") String status) {
        return ResponseEntity.ok(serviceCenterService.listByStatus(status));
    }

    @PutMapping("/service-center-registrations/{id}/approve")
    public ResponseEntity<ServiceCenterDto> approve(@PathVariable Long id) {
        return ResponseEntity.ok(serviceCenterService.approve(id));
    }

    @PutMapping("/service-center-registrations/{id}/reject")
    public ResponseEntity<ServiceCenterDto> reject(@PathVariable Long id, @RequestBody RejectRequest req) {
        return ResponseEntity.ok(serviceCenterService.reject(id, req.getReason()));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() {
        long users = userRepository.count();
        long centres = serviceCenterRepository.count();
        long bookings = bookingRepository.count();
        long completed = bookingRepository.findAll().stream()
                .filter(b -> "Completed".equals(b.getStatus())).count();
        return ResponseEntity.ok(Map.of(
                "users", users,
                "centres", centres,
                "bookings", bookings,
                "completed", completed
        ));
    }
}
