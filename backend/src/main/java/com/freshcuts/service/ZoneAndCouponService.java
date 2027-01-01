package com.freshcuts.service;

import com.freshcuts.dto.CartDto.CouponCheckResponse;
import com.freshcuts.dto.ServiceabilityDto.*;
import com.freshcuts.entity.Coupon;
import com.freshcuts.entity.ServiceableZone;
import com.freshcuts.entity.enums.DiscountType;
import com.freshcuts.repository.CouponRepository;
import com.freshcuts.repository.ServiceableZoneRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
public class ZoneAndCouponService {

    private final ServiceableZoneRepository zoneRepository;
    private final CouponRepository couponRepository;

    public ZoneAndCouponService(ServiceableZoneRepository zoneRepository, CouponRepository couponRepository) {
        this.zoneRepository = zoneRepository;
        this.couponRepository = couponRepository;
    }

    public List<ZoneResponse> listAllZones() {
        return zoneRepository.findByActiveTrueOrderByCityAsc().stream()
                .map(this::toZoneResponse)
                .toList();
    }

    public List<ZoneResponse> searchZones(String query) {
        if (query == null || query.isBlank()) {
            return listAllZones();
        }
        return zoneRepository.searchZones(query.trim()).stream()
                .map(this::toZoneResponse)
                .toList();
    }

    public ZoneResponse checkPincode(String pincode) {
        if (pincode == null || pincode.isBlank()) {
            return unserviceable("");
        }
        return zoneRepository.findByPincodeAndActiveTrue(pincode.trim())
                .map(this::toZoneResponse)
                .orElseGet(() -> unserviceable(pincode.trim()));
    }

    public List<CouponDto> listActiveCoupons() {
        LocalDate today = LocalDate.now();
        return couponRepository.findByActiveTrueOrderByMinOrderAmountAsc().stream()
                .filter(c -> c.getValidUntil() == null || !c.getValidUntil().isBefore(today))
                .map(c -> new CouponDto(
                        c.getId(), c.getCode(), c.getTitle(), c.getDescription(),
                        c.getDiscountType(), c.getDiscountValue(), c.getMinOrderAmount(),
                        c.getMaxDiscountAmount(), c.getValidUntil()
                ))
                .toList();
    }

    public CouponCheckResponse validateCoupon(String code, BigDecimal subtotal) {
        if (code == null || code.isBlank()) {
            return new CouponCheckResponse(false, "", "Enter a coupon code", BigDecimal.ZERO);
        }
        Coupon coupon = couponRepository.findByCodeIgnoreCaseAndActiveTrue(code.trim()).orElse(null);
        if (coupon == null) {
            return new CouponCheckResponse(false, code.trim().toUpperCase(), "Invalid or expired coupon code", BigDecimal.ZERO);
        }
        if (coupon.getValidUntil() != null && coupon.getValidUntil().isBefore(LocalDate.now())) {
            return new CouponCheckResponse(false, coupon.getCode(), "This coupon has expired", BigDecimal.ZERO);
        }
        if (subtotal.compareTo(coupon.getMinOrderAmount()) < 0) {
            return new CouponCheckResponse(false, coupon.getCode(),
                    "Add ₹" + coupon.getMinOrderAmount().subtract(subtotal) + " more to apply " + coupon.getCode(),
                    BigDecimal.ZERO);
        }

        BigDecimal discount;
        if (coupon.getDiscountType() == DiscountType.PERCENTAGE) {
            discount = subtotal.multiply(coupon.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            if (discount.compareTo(coupon.getMaxDiscountAmount()) > 0) {
                discount = coupon.getMaxDiscountAmount();
            }
        } else {
            discount = coupon.getDiscountValue().min(subtotal);
        }

        return new CouponCheckResponse(true, coupon.getCode(),
                "Coupon applied! You save ₹" + discount.setScale(0, RoundingMode.HALF_UP),
                discount.setScale(2, RoundingMode.HALF_UP));
    }

    private ZoneResponse toZoneResponse(ServiceableZone z) {
        List<String> slots = new ArrayList<>();
        if (z.isExpressAvailable()) {
            slots.add("Express in " + z.getExpressEtaMinutes() + " mins");
        }
        slots.add("Today, 5 PM – 7 PM");
        slots.add("Today, 7 PM – 9 PM");
        slots.add("Tomorrow, 7 AM – 9 AM");
        slots.add("Tomorrow, 10 AM – 12 PM");
        return new ZoneResponse(
                true, z.getPincode(), z.getCity(), z.getAreaName(),
                z.getExpressEtaMinutes(), z.isExpressAvailable(),
                z.getMinFreeDeliveryAmount(), z.getDeliveryFee(), slots
        );
    }

    private ZoneResponse unserviceable(String pincode) {
        return new ZoneResponse(
                false, pincode, "Not Serviceable", "Try Bengaluru 560001, Mumbai 400001, Delhi 110001 or Hyderabad 500001",
                0, false, new BigDecimal("499.00"), new BigDecimal("39.00"), List.of()
        );
    }
}
