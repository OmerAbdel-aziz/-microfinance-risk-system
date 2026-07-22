package com.microfinance.loanrisk.dto;

import com.microfinance.loanrisk.enums.DecisionType;
import jakarta.validation.constraints.NotNull;

public class DecisionRequest {

    @NotNull(message = "Decision type is required")
    private DecisionType type;

    private String reason;

    public DecisionType getType() { return type; }
    public void setType(DecisionType type) { this.type = type; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
