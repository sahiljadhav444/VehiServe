package com.vehiserve.repository;

import com.vehiserve.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findAllByUserIdOrderByCreatedAtDesc(Long userId);
    List<Booking> findAllByServiceCenterIdOrderByCreatedAtDesc(Long serviceCenterId);
}
