package com.vehiserve.controller;

import com.vehiserve.dto.AuthDtos.UserDto;
import com.vehiserve.entity.User;
import com.vehiserve.exception.ApiException;
import com.vehiserve.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/me")
    public ResponseEntity<UserDto> me(@AuthenticationPrincipal UserDetails principal) {
        User u = userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> ApiException.notFound("User not found"));
        return ResponseEntity.ok(UserDto.builder()
                .id(u.getId()).name(u.getName()).email(u.getEmail())
                .role(u.getRole().name()).centreId(u.getCentreId()).build());
    }

    @PutMapping("/me")
    public ResponseEntity<UserDto> updateMe(@AuthenticationPrincipal UserDetails principal,
                                            @RequestBody Map<String, String> body) {
        User u = userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> ApiException.notFound("User not found"));
        if (body.get("name") != null) u.setName(body.get("name"));
        if (body.get("phone") != null) u.setPhone(body.get("phone"));
        userRepository.save(u);
        return me(principal);
    }
}
