package tz.co.cotronics.portfolio;

import org.springframework.stereotype.Service;
import tz.co.cotronics.controller.ResourceNotFoundException;
import tz.co.cotronics.entity.PortfolioItem;
import tz.co.cotronics.repository.MediaAssetRepository;
import tz.co.cotronics.repository.PortfolioItemRepository;
import tz.co.cotronics.security.HtmlSanitizerService;

import java.net.URI;
import java.text.Normalizer;
import java.util.Locale;
import java.util.UUID;

@Service
public class PortfolioService {
    private final PortfolioItemRepository items;
    private final MediaAssetRepository media;
    private final HtmlSanitizerService sanitizer;
    private final WebsitePreview previews;

    public PortfolioService(PortfolioItemRepository items, MediaAssetRepository media,
                            HtmlSanitizerService sanitizer, WebsitePreview previews) {
        this.items = items;
        this.media = media;
        this.sanitizer = sanitizer;
        this.previews = previews;
    }

    public PortfolioItem save(PortfolioItem item) {
        if (item.getTitle() == null || item.getTitle().isBlank() || item.getTitle().length() > 200
            || item.getSummary() == null || item.getSummary().isBlank()) {
            throw new IllegalArgumentException("Enter a project title (up to 200 characters) and summary.");
        }
        if (item.getMediaId() != null && media.findByIdAndDeletedAtIsNull(item.getMediaId())
            .filter(asset -> asset.getMimeType().startsWith("image/")).isEmpty()) {
            throw new IllegalArgumentException("Select an available image from the media library.");
        }
        PortfolioItem current = item.getId() == null ? null : items.findById(item.getId())
            .filter(p -> p.getDeletedAt() == null)
            .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        item.setSlug(current == null ? slug(item.getTitle()) : current.getSlug());
        item.setDeletedAt(null);
        item.setFullDescription(sanitizer.sanitize(item.getFullDescription()));
        if ("PRODUCT".equals(item.getProjectType())) {
            if (item.getMediaId() == null) throw new IllegalArgumentException("Choose a product image.");
            item.setUseScreenshot(false);
            item.setLiveUrl(null);
            item.setPreviewImageUrl(null);
        } else if ("WEBSITE".equals(item.getProjectType())) {
            URI link = WebsitePreview.website(item.getLiveUrl());
            item.setLiveUrl(link.toString());
            if (item.isUseScreenshot() && item.getMediaId()==null)
                throw new IllegalArgumentException("Choose a landing page screenshot from the media library.");
            String preview = item.isUseScreenshot() ? null : previews.image(link);
            if (!item.isUseScreenshot() && preview == null && current != null && item.getLiveUrl().equals(current.getLiveUrl())) {
                preview = current.getPreviewImageUrl();
            }
            item.setPreviewImageUrl(preview);
        } else {
            throw new IllegalArgumentException("Choose Website or Product.");
        }
        return items.save(item);
    }

    private String slug(String title) {
        String base = Normalizer.normalize(title, Normalizer.Form.NFD).toLowerCase(Locale.ROOT)
            .replaceAll("\\p{M}+", "").replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        if (base.isBlank()) base = "project";
        if (base.length() > 145) base = base.substring(0, 145);
        return items.existsBySlug(base) ? base + "-" + UUID.randomUUID().toString().substring(0, 8) : base;
    }
}
