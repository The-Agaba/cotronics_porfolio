package tz.co.cotronics.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.Partner;

import java.util.List;

public interface PartnerRepository extends JpaRepository<Partner, Long> {
    List<Partner> findByVisibleTrueOrderBySortOrderAsc();
    List<Partner> findAllByOrderBySortOrderAsc();
}
