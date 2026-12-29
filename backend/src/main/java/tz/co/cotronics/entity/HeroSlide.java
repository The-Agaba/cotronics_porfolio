package tz.co.cotronics.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "hero_slides")
public class HeroSlide extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String variant = "HOME_1";
    private String eyebrow;
    @Column(nullable = false) private String heading;
    @Column(nullable = false, columnDefinition = "TEXT") private String subheading;
    @Column(name = "cta_primary_text") private String ctaPrimaryText;
    @Column(name = "cta_primary_url") private String ctaPrimaryUrl;
    @Column(name = "cta_secondary_text") private String ctaSecondaryText;
    @Column(name = "cta_secondary_url") private String ctaSecondaryUrl;
    @Column(name = "video_url") private String videoUrl;
    @Column(name = "media_id") private Long mediaId;
    @Column(name = "sort_order", nullable = false) private int sortOrder;
    @Column(name = "is_active", nullable = false) private boolean active = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getVariant() { return variant; }
    public void setVariant(String variant) { this.variant = variant; }
    public String getEyebrow() { return eyebrow; }
    public void setEyebrow(String eyebrow) { this.eyebrow = eyebrow; }
    public String getHeading() { return heading; }
    public void setHeading(String heading) { this.heading = heading; }
    public String getSubheading() { return subheading; }
    public void setSubheading(String subheading) { this.subheading = subheading; }
    public String getCtaPrimaryText() { return ctaPrimaryText; }
    public void setCtaPrimaryText(String ctaPrimaryText) { this.ctaPrimaryText = ctaPrimaryText; }
    public String getCtaPrimaryUrl() { return ctaPrimaryUrl; }
    public void setCtaPrimaryUrl(String ctaPrimaryUrl) { this.ctaPrimaryUrl = ctaPrimaryUrl; }
    public String getCtaSecondaryText() { return ctaSecondaryText; }
    public void setCtaSecondaryText(String ctaSecondaryText) { this.ctaSecondaryText = ctaSecondaryText; }
    public String getCtaSecondaryUrl() { return ctaSecondaryUrl; }
    public void setCtaSecondaryUrl(String ctaSecondaryUrl) { this.ctaSecondaryUrl = ctaSecondaryUrl; }
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
    public Long getMediaId() { return mediaId; }
    public void setMediaId(Long mediaId) { this.mediaId = mediaId; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
