package com.microfinance.loanrisk.dto;

import com.microfinance.loanrisk.enums.UserRole;
import java.util.UUID;

public class AuthResponse {

    private String token;
    private String email;
    private UserRole role;
    private UUID userId;

    public AuthResponse(String token, String email, UserRole role, UUID userId) {
        this.token = token;
        this.email = email;
        this.role = role;
        this.userId = userId;
    }

    public String getToken() { return token; }
    public String getEmail() { return email; }
    public UserRole getRole() { return role; }
    public UUID getUserId() { return userId; }
}
