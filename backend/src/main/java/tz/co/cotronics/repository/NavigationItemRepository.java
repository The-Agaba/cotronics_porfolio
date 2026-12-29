package tz.co.cotronics.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.NavigationItem;

import java.util.List;

public interface NavigationItemRepository extends JpaRepository<NavigationItem, Long> {
    List<NavigationItem> findByVisibleTrueOrderByLocationAscSortOrderAsc();
    List<NavigationItem> findAllByOrderByLocationAscSortOrderAsc();
}
