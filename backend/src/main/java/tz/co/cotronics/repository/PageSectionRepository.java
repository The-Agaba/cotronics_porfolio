package tz.co.cotronics.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.PageSection;

import java.util.List;
import java.util.Optional;

public interface PageSectionRepository extends JpaRepository<PageSection, Long> {
    Optional<PageSection> findByPageSlugAndSectionKey(String pageSlug, String sectionKey);
    List<PageSection> findByPageSlugAndVisibleTrueOrderBySortOrderAsc(String pageSlug);
    List<PageSection> findAllByOrderByPageSlugAscSortOrderAsc();
}
