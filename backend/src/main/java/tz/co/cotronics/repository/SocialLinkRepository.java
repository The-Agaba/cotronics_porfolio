package tz.co.cotronics.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.SocialLink;

import java.util.List;

public interface SocialLinkRepository extends JpaRepository<SocialLink, Long> {
    List<SocialLink> findByVisibleTrueOrderBySortOrderAsc();
    List<SocialLink> findAllByOrderBySortOrderAsc();
}
