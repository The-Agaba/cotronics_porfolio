package tz.co.cotronics.controller;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import tz.co.cotronics.dto.PageResponse;
import tz.co.cotronics.entity.MediaAsset;
import tz.co.cotronics.repository.MediaAssetRepository;
import tz.co.cotronics.repository.BrandingSettingsRepository;
import tz.co.cotronics.security.AuditService;
import tz.co.cotronics.storage.StorageService;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/media")
public class AdminMediaController {

    private final MediaAssetRepository mediaRepo;
    private final StorageService storageService;
    private final AuditService auditService;
    private final BrandingSettingsRepository brandingRepo;

    public AdminMediaController(MediaAssetRepository mediaRepo, StorageService storageService, AuditService auditService,
                                BrandingSettingsRepository brandingRepo) {
        this.mediaRepo = mediaRepo;
        this.storageService = storageService;
        this.auditService = auditService;
        this.brandingRepo = brandingRepo;
    }

    @GetMapping
    public PageResponse<MediaAsset> list(@RequestParam(required = false) String q,
                                         @RequestParam(defaultValue = "0") int page,
                                         @RequestParam(defaultValue = "24") int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100));
        Page<MediaAsset> result = (q != null && !q.isBlank())
            ? mediaRepo.findByDeletedAtIsNullAndPortraitFalseAndOriginalFilenameContainingIgnoreCaseOrderByCreatedAtDesc(q.trim(), pageable)
            : mediaRepo.findByDeletedAtIsNullAndPortraitFalseOrderByCreatedAtDesc(pageable);
        return new PageResponse<>(result.getContent(), result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public MediaAsset selected(@PathVariable Long id) {
        return mediaRepo.findByIdAndDeletedAtIsNull(id)
            .orElseThrow(() -> new ResourceNotFoundException("Image not found"));
    }

    @PostMapping("/upload")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public MediaAsset upload(@RequestParam("file") MultipartFile file,
                             @RequestParam(defaultValue = "false") boolean portrait,
                             @RequestParam(required = false) MultipartFile small,
                             @RequestParam(required = false) MultipartFile large,
                             @RequestParam(defaultValue = "0") int width,
                             @RequestParam(required = false, defaultValue = "") String altText) {
        StorageService.StoredFile stored = storageService.store(file, small, large, width);
        MediaAsset asset = new MediaAsset();
        asset.setFilename(stored.filename());
        asset.setOriginalFilename(file.getOriginalFilename() != null ? file.getOriginalFilename() : stored.filename());
        asset.setStoragePath(stored.storagePath());
        asset.setPublicUrl(stored.publicUrl());
        asset.setMimeType(stored.mimeType());
        asset.setSizeBytes(stored.sizeBytes());
        asset.setAltText(altText);
        asset.setPlaceholder(false);
        asset.setPortrait(portrait);
        MediaAsset saved = mediaRepo.save(asset);
        auditService.log("UPLOAD", "MediaAsset", String.valueOf(saved.getId()), "{\"filename\":\"" + saved.getOriginalFilename() + "\"}");
        return saved;
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public MediaAsset updateAlt(@PathVariable Long id, @RequestBody Map<String, String> body) {
        MediaAsset asset = mediaRepo.findByIdAndDeletedAtIsNull(id)
            .orElseThrow(() -> new ResourceNotFoundException("Media asset not found"));
        if (body.containsKey("altText")) {
            asset.setAltText(body.get("altText"));
        }
        MediaAsset saved = mediaRepo.save(asset);
        auditService.log("UPDATE", "MediaAsset", String.valueOf(id), "{}");
        return saved;
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        MediaAsset asset = mediaRepo.findByIdAndDeletedAtIsNull(id)
            .orElseThrow(() -> new ResourceNotFoundException("Media asset not found"));
        if (isProtectedBrandingAsset(asset)) {
            throw new IllegalStateException("Logo and favicon assets cannot be deleted. Edit or replace them instead.");
        }
        asset.setDeletedAt(Instant.now());
        mediaRepo.save(asset);
        storageService.delete(asset.getStoragePath());
        auditService.log("DELETE", "MediaAsset", String.valueOf(id), "{}");
        return ResponseEntity.noContent().build();
    }

    private boolean isProtectedBrandingAsset(MediaAsset asset) {
        String filename = asset.getOriginalFilename() == null ? "" : asset.getOriginalFilename().toLowerCase();
        if (filename.contains("logo") || filename.contains("favicon")) {
            return true;
        }
        return brandingRepo.findAll().stream().anyMatch(branding ->
            idMatches(asset.getId(), branding.getLogoLightId())
                || idMatches(asset.getId(), branding.getLogoDarkId())
                || idMatches(asset.getId(), branding.getFaviconId())
        );
    }

    private boolean idMatches(Long assetId, Long brandingId) {
        return assetId != null && assetId.equals(brandingId);
    }
}
