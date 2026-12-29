package tz.co.cotronics.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "social_links")
public class SocialLink extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String platform;
    @Column(nullable = false) private String url;
    @Column(name = "icon_class", nullable = false) private String iconClass;
    @Column(name = "sort_order", nullable = false) private int sortOrder;
    @Column(name = "is_visible", nullable = false) private boolean visible = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPlatform() { return platform; }
    public void setPlatform(String platform) { this.platform = platform; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public String getIconClass() { return iconClass; }
    public void setIconClass(String iconClass) { this.iconClass = iconClass; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
    public boolean isVisible() { return visible; }
    public void setVisible(boolean visible) { this.visible = visible; }
}
