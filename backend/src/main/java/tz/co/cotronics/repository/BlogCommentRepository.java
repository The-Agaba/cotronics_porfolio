package tz.co.cotronics.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.BlogComment;

import java.util.List;

public interface BlogCommentRepository extends JpaRepository<BlogComment, Long> {
    @org.springframework.data.jpa.repository.Query("""
        select c from BlogComment c where c.postId = :post and
        (c.approved = true or c.ownerHash = :owner) order by c.createdAt desc
        """)
    List<BlogComment> visible(Long post, String owner);
    List<BlogComment> findAllByOrderByCreatedAtDesc();
}
