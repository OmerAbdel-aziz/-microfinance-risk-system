package com.microfinance.loanrisk.controller;

import com.microfinance.loanrisk.dto.AuthResponse;
import com.microfinance.loanrisk.dto.LoginRequest;
import com.microfinance.loanrisk.dto.RegisterRequest;
import com.microfinance.loanrisk.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request)
                .<ResponseEntity<?>>map(auth -> ResponseEntity.status(201).body((Object) auth))
                .orElseGet(() -> ResponseEntity
                        .status(409)
                        .body(Map.of("error", "Email already exists")));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request)
                .<ResponseEntity<?>>map(auth -> ResponseEntity.ok((Object) auth))
                .orElseGet(() -> ResponseEntity
                        .status(401)
                        .body(Map.of("error", "Invalid email or password")));
    }
}
