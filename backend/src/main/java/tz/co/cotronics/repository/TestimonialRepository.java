package tz.co.cotronics.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.Testimonial;

import java.util.List;

public interface TestimonialRepository extends JpaRepository<Testimonial, Long> {
    List<Testimonial> findByDeletedAtIsNullAndApprovedTrueOrderBySortOrderAsc();
    Page<Testimonial> findByDeletedAtIsNullOrderBySortOrderAsc(Pageable pageable);
}
