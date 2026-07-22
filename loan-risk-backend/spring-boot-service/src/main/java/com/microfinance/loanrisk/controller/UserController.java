package com.microfinance.loanrisk.controller;

import com.microfinance.loanrisk.dto.UserResponse;
import com.microfinance.loanrisk.entity.User;
import com.microfinance.loanrisk.enums.UserRole;
import com.microfinance.loanrisk.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String name = body.getOrDefault("name", "");
        String betterAuthId = body.get("betterAuthId");

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
        }

        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.status(409).body(Map.of("error", "User already exists"));
        }

        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
        user.setRole(UserRole.BORROWER);
        userRepository.save(user);

        if (betterAuthId != null && !betterAuthId.isBlank()) {
            user.setBetterAuthId(betterAuthId);
            userRepository.save(user);
        }

        return ResponseEntity.status(201).body(
                new UserResponse(user.getId(), user.getEmail(), name, user.getRole(), user.getBetterAuthId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable UUID id) {
        Optional<User> userOpt = userRepository.findById(id);
        return userOpt
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(
                        new UserResponse(user.getId(), user.getEmail(), null, user.getRole(), user.getBetterAuthId())))
                .orElseGet(() -> ResponseEntity.status(404).body(Map.of("error", "User not found")));
    }

    @GetMapping("/by-email")
    public ResponseEntity<?> getUserByEmail(@RequestParam String email) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        return userOpt
                .<ResponseEntity<?>>map(user -> ResponseEntity.ok(
                        new UserResponse(user.getId(), user.getEmail(), null, user.getRole(), user.getBetterAuthId())))
                .orElseGet(() -> ResponseEntity.status(404).body(Map.of("error", "User not found")));
    }
}
