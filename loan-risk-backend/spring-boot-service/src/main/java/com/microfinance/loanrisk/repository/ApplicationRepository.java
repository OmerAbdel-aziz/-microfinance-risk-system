package com.microfinance.loanrisk.repository;

import com.microfinance.loanrisk.entity.Application;
import com.microfinance.loanrisk.enums.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface ApplicationRepository extends JpaRepository<Application, UUID> {
    List<Application> findByUserIdOrderByCreatedAtDesc(UUID userId);
    List<Application> findByStatus(ApplicationStatus status);
}
