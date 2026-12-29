package tz.co.cotronics.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.PortfolioCategory;

import java.util.List;

public interface PortfolioCategoryRepository extends JpaRepository<PortfolioCategory, Long> {
    List<PortfolioCategory> findAllByOrderBySortOrderAsc();
}
