package com.freshcuts.controller;

import com.freshcuts.dto.CartDto.*;
import com.freshcuts.entity.User;
import com.freshcuts.security.SecurityUtils;
import com.freshcuts.service.CartService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;
    private final SecurityUtils securityUtils;

    public CartController(CartService cartService, SecurityUtils securityUtils) {
        this.cartService = cartService;
        this.securityUtils = securityUtils;
    }

    @GetMapping
    public CartSummaryDto getCart() {
        User user = securityUtils.getCurrentUser();
        return cartService.getCart(user);
    }

    @PutMapping("/items")
    public CartSummaryDto updateItem(@Valid @RequestBody CartUpdateRequest req) {
        User user = securityUtils.getCurrentUser();
        return cartService.updateCartItem(user, req);
    }

    @PostMapping("/sync")
    public CartSummaryDto syncCart(@Valid @RequestBody CartSyncRequest req) {
        User user = securityUtils.getCurrentUser();
        return cartService.syncGuestCart(user, req);
    }

    @DeleteMapping
    public CartSummaryDto clearCart() {
        User user = securityUtils.getCurrentUser();
        return cartService.clearCart(user);
    }
}
