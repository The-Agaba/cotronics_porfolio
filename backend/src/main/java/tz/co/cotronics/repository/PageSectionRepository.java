package tz.co.cotronics.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.PageSection;

import java.util.List;

public interface PageSectionRepository extends JpaRepository<PageSection, Long> {
    List<PageSection> findByPageSlugAndVisibleTrueOrderBySortOrderAsc(String pageSlug);
    List<PageSection> findAllByOrderByPageSlugAscSortOrderAsc();
}
