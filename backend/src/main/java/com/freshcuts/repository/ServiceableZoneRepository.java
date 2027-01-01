package com.freshcuts.repository;

import com.freshcuts.entity.ServiceableZone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ServiceableZoneRepository extends JpaRepository<ServiceableZone, Long> {
    Optional<ServiceableZone> findByPincodeAndActiveTrue(String pincode);
    List<ServiceableZone> findByActiveTrueOrderByCityAsc();

    @Query("SELECT z FROM ServiceableZone z WHERE z.active = true AND (" +
           "LOWER(z.city) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(z.areaName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "z.pincode LIKE CONCAT('%', :q, '%')) ORDER BY z.city ASC")
    List<ServiceableZone> searchZones(@Param("q") String query);
}
