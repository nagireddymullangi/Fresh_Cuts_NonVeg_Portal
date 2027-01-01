package com.freshcuts.dto;

import com.freshcuts.entity.enums.DiscountType;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class ServiceabilityDto {

    public record ZoneResponse(
        boolean serviceable,
        String pincode,
        String city,
        String areaName,
        Integer expressEtaMinutes,
        boolean expressAvailable,
        BigDecimal minFreeDeliveryAmount,
        BigDecimal deliveryFee,
        List<String> availableSlots
    ) {}

    public record CouponDto(
        Long id,
        String code,
        String title,
        String description,
        DiscountType discountType,
        BigDecimal discountValue,
        BigDecimal minOrderAmount,
        BigDecimal maxDiscountAmount,
        LocalDate validUntil
    ) {}
}
