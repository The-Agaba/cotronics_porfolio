package tz.co.cotronics.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "navigation_items")
public class NavigationItem extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String label;
    @Column(nullable = false) private String url;
    @Column(name = "parent_id") private Long parentId;
    @Column(nullable = false) private String location;
    @Column(name = "sort_order", nullable = false) private int sortOrder;
    @Column(name = "is_visible", nullable = false) private boolean visible = true;
    @Column(name = "is_cta", nullable = false) private boolean cta = false;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public Long getParentId() { return parentId; }
    public void setParentId(Long parentId) { this.parentId = parentId; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
    public boolean isVisible() { return visible; }
    public void setVisible(boolean visible) { this.visible = visible; }
    public boolean isCta() { return cta; }
    public void setCta(boolean cta) { this.cta = cta; }
}
