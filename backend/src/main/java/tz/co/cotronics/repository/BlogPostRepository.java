package tz.co.cotronics.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.BlogPost;

import java.util.List;
import java.util.Optional;

public interface BlogPostRepository extends JpaRepository<BlogPost, Long> {
    boolean existsBySlug(String slug);
    List<BlogPost> findByDeletedAtIsNullAndStatusOrderByCreatedAtDesc(String status);
    List<BlogPost> findByDeletedAtIsNullAndStatusOrderByPublishedAtDesc(String status);
    Page<BlogPost> findByDeletedAtIsNullAndStatusAndTitleContainingIgnoreCaseOrderByPublishedAtDesc(String status, String q, Pageable pageable);
    Page<BlogPost> findByDeletedAtIsNullAndStatusOrderByPublishedAtDesc(String status, Pageable pageable);
    Page<BlogPost> findByDeletedAtIsNullOrderByCreatedAtDesc(Pageable pageable);
    Optional<BlogPost> findBySlugAndDeletedAtIsNull(String slug);
}
