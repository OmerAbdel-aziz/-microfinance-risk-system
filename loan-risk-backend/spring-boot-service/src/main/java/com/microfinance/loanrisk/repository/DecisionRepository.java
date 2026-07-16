package com.microfinance.loanrisk.repository;

import com.microfinance.loanrisk.entity.Decision;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface DecisionRepository extends JpaRepository<Decision, UUID> {
    Optional<Decision> findByApplicationId(UUID applicationId);
}
