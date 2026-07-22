package com.microfinance.loanrisk.dto;

import com.microfinance.loanrisk.enums.UserRole;
import java.util.UUID;

public class UserResponse {

    private UUID id;
    private String email;
    private String name;
    private UserRole role;
    private String betterAuthId;

    public UserResponse(UUID id, String email, String name, UserRole role, String betterAuthId) {
        this.id = id;
        this.email = email;
        this.name = name;
        this.role = role;
        this.betterAuthId = betterAuthId;
    }

    public UUID getId() { return id; }
    public String getEmail() { return email; }
    public String getName() { return name; }
    public UserRole getRole() { return role; }
    public String getBetterAuthId() { return betterAuthId; }
}
