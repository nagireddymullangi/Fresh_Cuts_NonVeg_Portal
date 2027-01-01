package com.freshcuts.controller;

import com.freshcuts.dto.OrderDto.AddressDto;
import com.freshcuts.dto.OrderDto.AddressRequest;
import com.freshcuts.entity.User;
import com.freshcuts.security.SecurityUtils;
import com.freshcuts.service.AddressService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
public class AddressController {

    private final AddressService addressService;
    private final SecurityUtils securityUtils;

    public AddressController(AddressService addressService, SecurityUtils securityUtils) {
        this.addressService = addressService;
        this.securityUtils = securityUtils;
    }

    @GetMapping
    public List<AddressDto> list() {
        User user = securityUtils.getCurrentUser();
        return addressService.listAddresses(user);
    }

    @PostMapping
    public AddressDto create(@Valid @RequestBody AddressRequest req) {
        User user = securityUtils.getCurrentUser();
        return addressService.createAddress(user, req);
    }

    @PutMapping("/{id}")
    public AddressDto update(@PathVariable Long id, @Valid @RequestBody AddressRequest req) {
        User user = securityUtils.getCurrentUser();
        return addressService.updateAddress(user, id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        User user = securityUtils.getCurrentUser();
        addressService.deleteAddress(user, id);
        return ResponseEntity.noContent().build();
    }
}
