package tz.co.cotronics.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import tz.co.cotronics.entity.MediaAsset;

import java.util.Optional;

public interface MediaAssetRepository extends JpaRepository<MediaAsset, Long> {
    Page<MediaAsset> findByDeletedAtIsNullAndPortraitFalseAndOriginalFilenameContainingIgnoreCaseOrderByCreatedAtDesc(String q, Pageable pageable);
    Page<MediaAsset> findByDeletedAtIsNullAndPortraitFalseOrderByCreatedAtDesc(Pageable pageable);
    Optional<MediaAsset> findByIdAndDeletedAtIsNull(Long id);
}
