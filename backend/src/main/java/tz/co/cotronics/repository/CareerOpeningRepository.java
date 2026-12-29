package tz.co.cotronics.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.CareerOpening;

import java.util.List;

public interface CareerOpeningRepository extends JpaRepository<CareerOpening, Long> {
    List<CareerOpening> findByDeletedAtIsNullAndStatusOrderByCreatedAtDesc(String status);
    Page<CareerOpening> findByDeletedAtIsNullOrderByCreatedAtDesc(Pageable pageable);
}
