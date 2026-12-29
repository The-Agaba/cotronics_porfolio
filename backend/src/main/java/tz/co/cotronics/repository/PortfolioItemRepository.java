package tz.co.cotronics.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.PortfolioItem;

import java.util.List;
import java.util.Optional;

public interface PortfolioItemRepository extends JpaRepository<PortfolioItem, Long> {
    boolean existsBySlug(String slug);
    List<PortfolioItem> findByDeletedAtIsNullAndStatusOrderBySortOrderAsc(String status);
    Page<PortfolioItem> findByDeletedAtIsNullAndTitleContainingIgnoreCaseOrderBySortOrderAsc(String q, Pageable pageable);
    Page<PortfolioItem> findByDeletedAtIsNullOrderBySortOrderAsc(Pageable pageable);
    Optional<PortfolioItem> findBySlugAndDeletedAtIsNull(String slug);
}
