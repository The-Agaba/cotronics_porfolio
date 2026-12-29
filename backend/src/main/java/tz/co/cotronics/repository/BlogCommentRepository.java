package tz.co.cotronics.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.BlogComment;

import java.util.List;

public interface BlogCommentRepository extends JpaRepository<BlogComment, Long> {
    List<BlogComment> findByPostIdAndApprovedTrueOrderByCreatedAtDesc(Long postId);
    List<BlogComment> findAllByOrderByCreatedAtDesc();
}
