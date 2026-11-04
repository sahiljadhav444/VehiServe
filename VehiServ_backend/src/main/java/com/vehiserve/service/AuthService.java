package com.vehiserve.service;

import com.vehiserve.dto.AuthDtos.*;
import com.vehiserve.entity.Role;
import com.vehiserve.entity.ServiceCenter;
import com.vehiserve.entity.User;
import com.vehiserve.exception.ApiException;
import com.vehiserve.repository.ServiceCenterRepository;
import com.vehiserve.repository.UserRepository;
import com.vehiserve.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final ServiceCenterRepository serviceCenterRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authManager;
    private final JwtService jwtService;

    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw ApiException.conflict("Email already registered");
        }
        User u = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .phone(req.getPhone())
                .role(Role.USER)
                .build();
        userRepository.save(u);
        return authResponseFor(u);
    }

    public AuthResponse login(LoginRequest req) {
        authManager.authenticate(new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));
        User u = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> ApiException.notFound("User not found"));
        return authResponseFor(u);
    }

    /**
     * Service centres self-register but must be approved by an admin.
     * We store the credentials on a shell User row with role SERVICE_CENTER
     * that is initially disabled by the centre.status = "pending" convention.
     */
    public void registerServiceCenter(ServiceCenterRegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())
                || serviceCenterRepository.findByEmail(req.getEmail()).isPresent()) {
            throw ApiException.conflict("Email already registered");
        }
        ServiceCenter sc = ServiceCenter.builder()
                .name(req.getName())
                .ownerName(req.getOwnerName())
                .email(req.getEmail())
                .phone(req.getPhone())
                .address(req.getAddress())
                .city(req.getCity())
                .status("pending")
                .rating(0.0)
                .build();
        serviceCenterRepository.saveAndFlush(sc);

        // Create the user shell now so admin approval can flip a flag later.
        User u = User.builder()
                .name(req.getOwnerName())
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .phone(req.getPhone())
                .role(Role.SERVICE_CENTER_ADMIN)
                .centreId(sc.getId())
                .build();
        userRepository.save(u);
    }

    private AuthResponse authResponseFor(User u) {
        UserDetails ud = new org.springframework.security.core.userdetails.User(
                u.getEmail(), u.getPassword(), java.util.List.of());
        String token = jwtService.generateToken(ud, Map.of(
                "role", u.getRole().name(),
                "uid", u.getId(),
                "centreId", u.getCentreId() == null ? -1 : u.getCentreId()
        ));
        return AuthResponse.builder()
                .token(token)
                .user(UserDto.builder()
                        .id(u.getId())
                        .name(u.getName())
                        .email(u.getEmail())
                        .role(u.getRole().name())
                        .centreId(u.getCentreId())
                        .build())
                .build();
    }
}
