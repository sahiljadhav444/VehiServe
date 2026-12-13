package com.vehiserve.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

public class AuthDtos {

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class LoginRequest {
        @NotBlank @Email private String email;
        @NotBlank private String password;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class RegisterRequest {
        @NotBlank private String name;
        @NotBlank @Email private String email;
        @NotBlank private String password;
        private String phone;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class ServiceCenterRegisterRequest {
        @NotBlank private String name;
        @NotBlank private String ownerName;
        @NotBlank @Email private String email;
        @NotBlank private String password;
        @NotBlank private String phone;
        @NotBlank private String address;
        private String city;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class AuthResponse {
        private String token;
        private UserDto user;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class UserDto {
        private Long id;
        private String name;
        private String email;
        private String role;
        private Long centreId;
    }
}
