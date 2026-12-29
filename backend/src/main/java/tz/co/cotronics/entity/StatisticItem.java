package tz.co.cotronics.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "statistics")
public class StatisticItem extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String label;
    @Column(name = "stat_value", nullable = false) private int statValue;
    private String prefix = "";
    private String suffix = "+";
    @Column(name = "icon_class") private String iconClass = "bi-award";
    @Column(name = "sort_order", nullable = false) private int sortOrder;
    @Column(name = "is_visible", nullable = false) private boolean visible = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public int getStatValue() { return statValue; }
    public void setStatValue(int statValue) { this.statValue = statValue; }
    public String getPrefix() { return prefix; }
    public void setPrefix(String prefix) { this.prefix = prefix; }
    public String getSuffix() { return suffix; }
    public void setSuffix(String suffix) { this.suffix = suffix; }
    public String getIconClass() { return iconClass; }
    public void setIconClass(String iconClass) { this.iconClass = iconClass; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
    public boolean isVisible() { return visible; }
    public void setVisible(boolean visible) { this.visible = visible; }
}
