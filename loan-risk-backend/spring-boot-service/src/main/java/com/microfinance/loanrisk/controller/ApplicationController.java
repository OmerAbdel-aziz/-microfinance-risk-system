package com.microfinance.loanrisk.controller;

import com.microfinance.loanrisk.config.UserContext;
import com.microfinance.loanrisk.dto.ApplicationResponse;
import com.microfinance.loanrisk.dto.CreateApplicationRequest;
import com.microfinance.loanrisk.dto.DecisionRequest;
import com.microfinance.loanrisk.entity.Application;
import com.microfinance.loanrisk.entity.Decision;
import com.microfinance.loanrisk.entity.User;
import com.microfinance.loanrisk.enums.ApplicationStatus;
import com.microfinance.loanrisk.enums.DecisionType;
import com.microfinance.loanrisk.repository.ApplicationRepository;
import com.microfinance.loanrisk.repository.DecisionRepository;
import com.microfinance.loanrisk.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/applications")
public class ApplicationController {

    private final ApplicationRepository applicationRepository;
    private final DecisionRepository decisionRepository;
    private final UserRepository userRepository;

    public ApplicationController(ApplicationRepository applicationRepository,
                                 DecisionRepository decisionRepository,
                                 UserRepository userRepository) {
        this.applicationRepository = applicationRepository;
        this.decisionRepository = decisionRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<ApplicationResponse>> list(
            @RequestParam(required = false) UUID userId,
            @RequestParam(required = false) String status) {

        UserContext ctx = UserContext.getCurrent();
        List<Application> applications;

        if ("OFFICER".equals(ctx.getRole())) {
            if (status != null && !status.isBlank()) {
                applications = applicationRepository.findByStatus(
                        ApplicationStatus.valueOf(status.toUpperCase()));
            } else {
                applications = applicationRepository.findAll();
            }
        } else {
            if (userId != null) {
                applications = applicationRepository.findByUserIdOrderByCreatedAtDesc(userId);
            } else {
                applications = applicationRepository.findByUserIdOrderByCreatedAtDesc(
                        UUID.fromString(ctx.getUserId()));
            }
        }

        List<ApplicationResponse> response = applications.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable UUID id) {
        UserContext ctx = UserContext.getCurrent();

        return applicationRepository.findById(id)
                .filter(app -> {
                    if ("BORROWER".equals(ctx.getRole())) {
                        return app.getUser().getId().toString().equals(ctx.getUserId());
                    }
                    return true;
                })
                .map(app -> ResponseEntity.ok((Object) toResponse(app)))
                .orElseGet(() -> ResponseEntity.status(404)
                        .body(Map.of("error", "Application not found")));
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody CreateApplicationRequest request) {
        UserContext ctx = UserContext.getCurrent();
        UUID userId = UUID.fromString(ctx.getUserId());

        User user = userRepository.findById(userId)
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setId(userId);
                    newUser.setEmail("unknown@example.com");
                    newUser.setPasswordHash("");
                    newUser.setRole(com.microfinance.loanrisk.enums.UserRole.BORROWER);
                    return userRepository.save(newUser);
                });

        Application app = new Application();
        app.setUser(user);
        app.setTrack(request.getTrack());
        app.setStatus(ApplicationStatus.SUBMITTED);
        app.setFormData(request.getFormData());

        Application saved = applicationRepository.save(app);
        return ResponseEntity.status(201).body(toResponse(saved));
    }

    @PostMapping("/{id}/decision")
    public ResponseEntity<?> makeDecision(
            @PathVariable UUID id,
            @Valid @RequestBody DecisionRequest request) {

        UserContext ctx = UserContext.getCurrent();

        if (!"OFFICER".equals(ctx.getRole())) {
            return ResponseEntity.status(403)
                    .body(Map.of("error", "Only officers can make decisions"));
        }

        return applicationRepository.findById(id)
                .map(app -> {
                    UUID officerId = UUID.fromString(ctx.getUserId());
                    User officer = userRepository.findById(officerId)
                            .orElseThrow(() -> new RuntimeException("Officer not found"));

                    Decision decision = new Decision();
                    decision.setApplication(app);
                    decision.setOfficer(officer);
                    decision.setDecision(request.getType());
                    decision.setReason(request.getReason());
                    decisionRepository.save(decision);

                    if (request.getType() == DecisionType.APPROVED) {
                        app.setStatus(ApplicationStatus.APPROVED);
                    } else {
                        app.setStatus(ApplicationStatus.DENIED);
                    }
                    applicationRepository.save(app);

                    return ResponseEntity.ok((Object) Map.of(
                            "success", true,
                            "applicationId", id,
                            "decision", request.getType().name()
                    ));
                })
                .orElseGet(() -> ResponseEntity.status(404)
                        .body(Map.of("error", "Application not found")));
    }

    private ApplicationResponse toResponse(Application app) {
        ApplicationResponse response = new ApplicationResponse();
        response.setId(app.getId());
        response.setUserId(app.getUser().getId());
        response.setTrack(app.getTrack());
        response.setStatus(app.getStatus());
        response.setFormData(app.getFormData());
        response.setCreatedAt(app.getCreatedAt());
        response.setUpdatedAt(app.getUpdatedAt());
        return response;
    }
}
