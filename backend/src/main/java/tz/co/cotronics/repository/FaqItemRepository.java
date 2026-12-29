package tz.co.cotronics.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.FaqItem;

import java.util.List;

public interface FaqItemRepository extends JpaRepository<FaqItem, Long> {
    List<FaqItem> findByDeletedAtIsNullAndStatusOrderBySortOrderAsc(String status);
    Page<FaqItem> findByDeletedAtIsNullOrderBySortOrderAsc(Pageable pageable);
}
