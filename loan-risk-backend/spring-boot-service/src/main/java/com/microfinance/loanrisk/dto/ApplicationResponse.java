package com.microfinance.loanrisk.dto;

import com.microfinance.loanrisk.enums.ApplicationStatus;
import com.microfinance.loanrisk.enums.LoanTrack;
import java.time.Instant;
import java.util.UUID;

public class ApplicationResponse {

    private UUID id;
    private UUID userId;
    private LoanTrack track;
    private ApplicationStatus status;
    private String formData;
    private Instant createdAt;
    private Instant updatedAt;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }

    public LoanTrack getTrack() { return track; }
    public void setTrack(LoanTrack track) { this.track = track; }

    public ApplicationStatus getStatus() { return status; }
    public void setStatus(ApplicationStatus status) { this.status = status; }

    public String getFormData() { return formData; }
    public void setFormData(String formData) { this.formData = formData; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
