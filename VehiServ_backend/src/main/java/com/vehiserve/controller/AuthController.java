package com.vehiserve.controller;

import com.vehiserve.dto.AuthDtos.*;
import com.vehiserve.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.ok(authService.register(req));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }

    @PostMapping("/service-center/register")
    public ResponseEntity<?> registerServiceCenter(@Valid @RequestBody ServiceCenterRegisterRequest req) {
        authService.registerServiceCenter(req);
        return ResponseEntity.accepted().body(java.util.Map.of(
                "message", "Registration submitted. Awaiting admin approval."
        ));
    }
}
