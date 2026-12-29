package tz.co.cotronics.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.TeamMember;

import java.util.List;

public interface TeamMemberRepository extends JpaRepository<TeamMember, Long> {
    List<TeamMember> findByDeletedAtIsNullAndStatusOrderBySortOrderAsc(String status);
    Page<TeamMember> findByDeletedAtIsNullOrderBySortOrderAsc(Pageable pageable);
}
