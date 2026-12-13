package com.vehiserve.dto;

import lombok.*;

public class ServiceCenterDtos {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ServiceCenterDto {
        private Long id;
        private String name;
        private String ownerName;
        private String email;
        private String phone;
        private String address;
        private String city;
        private Double rating;
        private String status;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class RejectRequest {
        private String reason;
    }
}
