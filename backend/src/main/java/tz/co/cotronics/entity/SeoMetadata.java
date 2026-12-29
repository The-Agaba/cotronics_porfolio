package tz.co.cotronics.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "seo_metadata")
public class SeoMetadata extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "page_slug", nullable = false, unique = true) private String pageSlug;
    @Column(name = "meta_title", nullable = false) private String metaTitle;
    @Column(name = "meta_description") private String metaDescription;
    @Column(name = "og_image_id") private Long ogImageId;
    @Column(nullable = false) private String robots = "index, follow";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPageSlug() { return pageSlug; }
    public void setPageSlug(String pageSlug) { this.pageSlug = pageSlug; }
    public String getMetaTitle() { return metaTitle; }
    public void setMetaTitle(String metaTitle) { this.metaTitle = metaTitle; }
    public String getMetaDescription() { return metaDescription; }
    public void setMetaDescription(String metaDescription) { this.metaDescription = metaDescription; }
    public Long getOgImageId() { return ogImageId; }
    public void setOgImageId(Long ogImageId) { this.ogImageId = ogImageId; }
    public String getRobots() { return robots; }
    public void setRobots(String robots) { this.robots = robots; }
}
