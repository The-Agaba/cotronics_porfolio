package tz.co.cotronics.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import tz.co.cotronics.entity.FaqItem;

import java.util.List;

public interface FaqItemRepository extends JpaRepository<FaqItem, Long> {
    List<FaqItem> findByDeletedAtIsNullAndStatusOrderBySortOrderAscIdAsc(String status);

    @Query("""
        select f from FaqItem f where f.deletedAt is null and
          (locate(lower(?1), lower(f.question)) > 0 or locate(lower(?1), lower(f.answer)) > 0)
        order by f.sortOrder, f.id
        """)
    Page<FaqItem> search(String text, Pageable pageable);
}
