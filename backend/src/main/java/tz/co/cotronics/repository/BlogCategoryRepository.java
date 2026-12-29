package tz.co.cotronics.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.BlogCategory;

public interface BlogCategoryRepository extends JpaRepository<BlogCategory, Long> {}
