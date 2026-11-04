package com.vehiserve.service;

import com.vehiserve.dto.ServiceCenterDtos.ServiceCenterDto;
import com.vehiserve.entity.ServiceCenter;
import com.vehiserve.exception.ApiException;
import com.vehiserve.repository.ServiceCenterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceCenterService {

    private final ServiceCenterRepository repo;

    public List<ServiceCenterDto> listApproved() {
        return repo.findAllByStatus("approved").stream().map(this::toDto).toList();
    }

    public List<ServiceCenterDto> listByStatus(String status) {
        List<ServiceCenter> rows = (status == null || "all".equalsIgnoreCase(status))
                ? repo.findAll() : repo.findAllByStatus(status);
        return rows.stream().map(this::toDto).toList();
    }

    public ServiceCenterDto create(ServiceCenterDto dto) {
        ServiceCenter sc = ServiceCenter.builder()
                .name(dto.getName())
                .ownerName(dto.getOwnerName())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .address(dto.getAddress())
                .city(dto.getCity())
                .rating(dto.getRating() == null ? 0.0 : dto.getRating())
                .status(dto.getStatus() == null ? "approved" : dto.getStatus())
                .build();
        return toDto(repo.save(sc));
    }

    public ServiceCenterDto update(Long id, ServiceCenterDto dto) {
        ServiceCenter sc = repo.findById(id).orElseThrow(() -> ApiException.notFound("Centre not found"));
        if (dto.getName() != null) sc.setName(dto.getName());
        if (dto.getPhone() != null) sc.setPhone(dto.getPhone());
        if (dto.getAddress() != null) sc.setAddress(dto.getAddress());
        if (dto.getCity() != null) sc.setCity(dto.getCity());
        if (dto.getRating() != null) sc.setRating(dto.getRating());
        return toDto(repo.save(sc));
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }

    public ServiceCenterDto approve(Long id) {
        ServiceCenter sc = repo.findById(id).orElseThrow(() -> ApiException.notFound("Centre not found"));
        sc.setStatus("approved");
        return toDto(repo.save(sc));
    }

    public ServiceCenterDto reject(Long id, String reason) {
        ServiceCenter sc = repo.findById(id).orElseThrow(() -> ApiException.notFound("Centre not found"));
        sc.setStatus("rejected");
        sc.setRejectedReason(reason);
        return toDto(repo.save(sc));
    }

    private ServiceCenterDto toDto(ServiceCenter sc) {
        return ServiceCenterDto.builder()
                .id(sc.getId())
                .name(sc.getName())
                .ownerName(sc.getOwnerName())
                .email(sc.getEmail())
                .phone(sc.getPhone())
                .address(sc.getAddress())
                .city(sc.getCity())
                .rating(sc.getRating())
                .status(sc.getStatus())
                .build();
    }
}
