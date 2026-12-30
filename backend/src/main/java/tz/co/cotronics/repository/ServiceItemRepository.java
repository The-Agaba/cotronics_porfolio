package tz.co.cotronics.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.ServiceItem;

import java.util.List;
import java.util.Optional;

public interface ServiceItemRepository extends JpaRepository<ServiceItem, Long> {
    boolean existsBySlug(String slug);
    List<ServiceItem> findByDeletedAtIsNullAndStatusOrderBySortOrderAsc(String status);
    Page<ServiceItem> findByDeletedAtIsNullAndTitleContainingIgnoreCaseOrderBySortOrderAsc(String q, Pageable pageable);
    Page<ServiceItem> findByDeletedAtIsNullOrderBySortOrderAsc(Pageable pageable);
    Optional<ServiceItem> findBySlugAndDeletedAtIsNull(String slug);
}
