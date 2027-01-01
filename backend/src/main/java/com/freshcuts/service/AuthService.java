package com.freshcuts.service;

import com.freshcuts.dto.AuthDto.*;
import com.freshcuts.entity.User;
import com.freshcuts.entity.enums.UserRole;
import com.freshcuts.exception.ApiException;
import com.freshcuts.repository.UserRepository;
import com.freshcuts.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        if (userRepository.existsByPhone(req.phone().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this phone number already exists");
        }

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPhone(req.phone().trim());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(UserRole.CUSTOMER);
        user.setPreferredPincode(req.preferredPincode() != null && !req.preferredPincode().isBlank()
                ? req.preferredPincode().trim() : "560001");

        User saved = userRepository.save(user);
        return new AuthResponse(jwtService.generateToken(saved), toSummary(saved));
    }

    public AuthResponse login(LoginRequest req) {
        String id = req.identifier().trim();
        User user = userRepository.findByEmailIgnoreCase(id)
                .or(() -> userRepository.findByPhone(id))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }
        return new AuthResponse(jwtService.generateToken(user), toSummary(user));
    }

    @Transactional
    public UserSummary updatePreferredPincode(User user, String pincode) {
        user.setPreferredPincode(pincode.trim());
        return toSummary(userRepository.save(user));
    }

    public UserSummary toSummary(User user) {
        return new UserSummary(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                user.getPreferredPincode()
        );
    }
}
