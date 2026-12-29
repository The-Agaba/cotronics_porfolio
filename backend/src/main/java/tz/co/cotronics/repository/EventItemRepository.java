package tz.co.cotronics.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.EventItem;

import java.util.List;

public interface EventItemRepository extends JpaRepository<EventItem, Long> {
    List<EventItem> findByDeletedAtIsNullAndStatusOrderByEventDateDesc(String status);
    Page<EventItem> findByDeletedAtIsNullOrderByEventDateDesc(Pageable pageable);
}
