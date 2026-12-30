package tz.co.cotronics.controller;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import tz.co.cotronics.entity.MediaAsset;
import tz.co.cotronics.repository.BlogPostRepository;
import tz.co.cotronics.repository.MediaAssetRepository;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
public class BlogPreviewController {
    private final BlogPostRepository articles;
    private final MediaAssetRepository media;

    public BlogPreviewController(BlogPostRepository articles, MediaAssetRepository media) {
        this.articles = articles;
        this.media = media;
    }

    @GetMapping("/api/admin/preview/drafts")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public ResponseEntity<List<Map<String,Object>>> drafts() {
        var drafts = articles.findByDeletedAtIsNullAndStatusOrderByCreatedAtDesc("DRAFT");
        var covers = media.findAllById(drafts.stream().map(b -> b.getCoverMediaId())
                .filter(java.util.Objects::nonNull).distinct().toList()).stream()
            .filter(m -> m.getDeletedAt()==null)
            .collect(Collectors.toMap(MediaAsset::getId, MediaAsset::getPublicUrl));
        var result = drafts.stream().map(b -> {
            var item = PublicController.mapBlogPost(b,covers);
            item.put("status","DRAFT");
            return item;
        }).toList();
        return ResponseEntity.ok().cacheControl(CacheControl.noStore().cachePrivate()).body(result);
    }
}
