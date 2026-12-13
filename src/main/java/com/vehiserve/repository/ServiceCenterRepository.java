package com.vehiserve.repository;

import com.vehiserve.entity.ServiceCenter;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ServiceCenterRepository extends JpaRepository<ServiceCenter, Long> {
    Optional<ServiceCenter> findByEmail(String email);
    List<ServiceCenter> findAllByStatus(String status);
}
