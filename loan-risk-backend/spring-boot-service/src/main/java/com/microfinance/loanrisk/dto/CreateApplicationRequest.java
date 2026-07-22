package com.microfinance.loanrisk.dto;

import com.microfinance.loanrisk.enums.LoanTrack;
import jakarta.validation.constraints.NotNull;

public class CreateApplicationRequest {

    @NotNull(message = "Track is required")
    private LoanTrack track;

    private String formData;

    public LoanTrack getTrack() { return track; }
    public void setTrack(LoanTrack track) { this.track = track; }

    public String getFormData() { return formData; }
    public void setFormData(String formData) { this.formData = formData; }
}
