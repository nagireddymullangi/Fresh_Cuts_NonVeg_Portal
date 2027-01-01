package com.freshcuts.controller;

import com.freshcuts.dto.CartDto.CouponCheckResponse;
import com.freshcuts.dto.ServiceabilityDto.*;
import com.freshcuts.service.ZoneAndCouponService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ZoneCouponController {

    private final ZoneAndCouponService service;

    public ZoneCouponController(ZoneAndCouponService service) {
        this.service = service;
    }

    @GetMapping("/zones")
    public List<ZoneResponse> listZones() {
        return service.listAllZones();
    }

    @GetMapping("/zones/search")
    public List<ZoneResponse> searchZones(@RequestParam(required = false, defaultValue = "") String q) {
        return service.searchZones(q);
    }

    @GetMapping("/zones/check/{pincode}")
    public ZoneResponse checkPincode(@PathVariable String pincode) {
        return service.checkPincode(pincode);
    }

    @GetMapping("/coupons")
    public List<CouponDto> listCoupons() {
        return service.listActiveCoupons();
    }

    @GetMapping("/coupons/validate")
    public CouponCheckResponse validateCoupon(
            @RequestParam String code,
            @RequestParam(defaultValue = "0") BigDecimal subtotal) {
        return service.validateCoupon(code, subtotal);
    }
}
