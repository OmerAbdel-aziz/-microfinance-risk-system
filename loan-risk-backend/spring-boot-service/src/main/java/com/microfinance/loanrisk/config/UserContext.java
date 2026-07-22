package com.microfinance.loanrisk.config;

public class UserContext {

    private static final ThreadLocal<UserContext> CURRENT = new ThreadLocal<>();

    private final String userId;
    private final String role;

    public UserContext(String userId, String role) {
        this.userId = userId;
        this.role = role;
    }

    public static void setCurrent(UserContext ctx) {
        CURRENT.set(ctx);
    }

    public static UserContext getCurrent() {
        return CURRENT.get();
    }

    public static void clear() {
        CURRENT.remove();
    }

    public String getUserId() {
        return userId;
    }

    public String getRole() {
        return role;
    }
}
