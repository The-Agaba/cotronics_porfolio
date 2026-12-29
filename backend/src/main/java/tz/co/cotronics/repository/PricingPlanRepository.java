package tz.co.cotronics.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.PricingPlan;

import java.util.List;

public interface PricingPlanRepository extends JpaRepository<PricingPlan, Long> {
    List<PricingPlan> findByDeletedAtIsNullAndStatusOrderBySortOrderAsc(String status);
    Page<PricingPlan> findByDeletedAtIsNullOrderBySortOrderAsc(Pageable pageable);
}
