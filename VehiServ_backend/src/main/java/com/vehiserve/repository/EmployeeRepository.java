package com.vehiserve.repository;

import com.vehiserve.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    List<Employee> findAllByServiceCenterId(Long serviceCenterId);
}
