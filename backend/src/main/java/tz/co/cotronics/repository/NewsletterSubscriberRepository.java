package tz.co.cotronics.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.NewsletterSubscriber;

import java.util.Optional;

public interface NewsletterSubscriberRepository extends JpaRepository<NewsletterSubscriber, Long> {
    Optional<NewsletterSubscriber> findByEmailIgnoreCase(String email);
    Page<NewsletterSubscriber> findByEmailContainingIgnoreCaseOrderByCreatedAtDesc(String q, Pageable pageable);
    Page<NewsletterSubscriber> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByActiveTrue();
}
