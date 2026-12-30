package tz.co.cotronics.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.Instant;

@Entity
@Table(name = "portfolio_items")
public class PortfolioItem extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String title;
    @Column(nullable = false, unique = true) private String slug;
    @Column(name = "category_id") private Long categoryId;
    @Column(name = "client_name") private String clientName;
    @Column(name = "completed_date") private String completedDate;
    @Column(nullable = false, columnDefinition = "TEXT") private String summary;
    @Column(name = "full_description", nullable = false, columnDefinition = "TEXT") private String fullDescription;
    @Column(name = "live_url") private String liveUrl;
    @Column(name = "project_type", nullable = false) private String projectType;
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    @Column(name = "preview_image_url", columnDefinition = "TEXT") private String previewImageUrl;
    @Column(name = "media_id") private Long mediaId;
    @Column(name = "gallery_json", nullable = false, columnDefinition = "TEXT") private String galleryJson = "[]";
    @Column(name = "sort_order", nullable = false) private int sortOrder;
    @Column(nullable = false) private String status = "PUBLISHED";
    @Column(name = "deleted_at") private Instant deletedAt;

    @Column(name="use_screenshot", nullable=false) private boolean useScreenshot;
    public boolean isUseScreenshot() { return useScreenshot; }
    public void setUseScreenshot(boolean value) { useScreenshot=value; }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
    public String getClientName() { return clientName; }
    public void setClientName(String clientName) { this.clientName = clientName; }
    public String getCompletedDate() { return completedDate; }
    public void setCompletedDate(String completedDate) { this.completedDate = completedDate; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getFullDescription() { return fullDescription; }
    public void setFullDescription(String fullDescription) { this.fullDescription = fullDescription; }
    public String getLiveUrl() { return liveUrl; }
    public void setLiveUrl(String liveUrl) { this.liveUrl = liveUrl; }
    public String getProjectType() { return projectType; }
    public void setProjectType(String projectType) { this.projectType = projectType; }
    public String getPreviewImageUrl() { return previewImageUrl; }
    public void setPreviewImageUrl(String previewImageUrl) { this.previewImageUrl = previewImageUrl; }
    public Long getMediaId() { return mediaId; }
    public void setMediaId(Long mediaId) { this.mediaId = mediaId; }
    public String getGalleryJson() { return galleryJson; }
    public void setGalleryJson(String galleryJson) { this.galleryJson = galleryJson; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getDeletedAt() { return deletedAt; }
    public void setDeletedAt(Instant deletedAt) { this.deletedAt = deletedAt; }
}
