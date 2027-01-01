package com.freshcuts.controller;

import com.freshcuts.dto.AuthDto.*;
import com.freshcuts.entity.User;
import com.freshcuts.security.SecurityUtils;
import com.freshcuts.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final SecurityUtils securityUtils;

    public AuthController(AuthService authService, SecurityUtils securityUtils) {
        this.authService = authService;
        this.securityUtils = securityUtils;
    }

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return authService.register(req);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @GetMapping("/me")
    public UserSummary me() {
        User user = securityUtils.getCurrentUser();
        return authService.toSummary(user);
    }

    @PatchMapping("/pincode")
    public UserSummary updatePincode(@RequestBody Map<String, String> body) {
        User user = securityUtils.getCurrentUser();
        return authService.updatePreferredPincode(user, body.getOrDefault("pincode", "560001"));
    }
}
