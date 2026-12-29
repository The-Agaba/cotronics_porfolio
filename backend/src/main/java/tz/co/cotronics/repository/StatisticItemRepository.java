package tz.co.cotronics.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.StatisticItem;

import java.util.List;

public interface StatisticItemRepository extends JpaRepository<StatisticItem, Long> {
    List<StatisticItem> findByVisibleTrueOrderBySortOrderAsc();
    List<StatisticItem> findAllByOrderBySortOrderAsc();
}
