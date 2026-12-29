package tz.co.cotronics.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "page_sections")
public class PageSection extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "page_slug", nullable = false) private String pageSlug;
    @Column(name = "section_key", nullable = false) private String sectionKey;
    private String eyebrow;
    private String title;
    @Column(columnDefinition = "TEXT") private String subtitle;
    @Column(columnDefinition = "TEXT") private String description;
    @Column(name = "content_json", nullable = false, columnDefinition = "TEXT") private String contentJson = "{}";
    @Column(name = "media_id") private Long mediaId;
    @Column(name = "sort_order", nullable = false) private int sortOrder;
    @Column(name = "is_visible", nullable = false) private boolean visible = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPageSlug() { return pageSlug; }
    public void setPageSlug(String pageSlug) { this.pageSlug = pageSlug; }
    public String getSectionKey() { return sectionKey; }
    public void setSectionKey(String sectionKey) { this.sectionKey = sectionKey; }
    public String getEyebrow() { return eyebrow; }
    public void setEyebrow(String eyebrow) { this.eyebrow = eyebrow; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSubtitle() { return subtitle; }
    public void setSubtitle(String subtitle) { this.subtitle = subtitle; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getContentJson() { return contentJson; }
    public void setContentJson(String contentJson) { this.contentJson = contentJson; }
    public Long getMediaId() { return mediaId; }
    public void setMediaId(Long mediaId) { this.mediaId = mediaId; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
    public boolean isVisible() { return visible; }
    public void setVisible(boolean visible) { this.visible = visible; }
}
