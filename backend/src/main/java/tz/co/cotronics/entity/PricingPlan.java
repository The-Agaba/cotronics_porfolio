package tz.co.cotronics.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "pricing_plans")
public class PricingPlan extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String name;
    @Column(name = "price_amount", nullable = false, precision = 14, scale = 2) private BigDecimal priceAmount;
    @Column(nullable = false) private String currency = "TZS";
    @Column(name = "billing_period", nullable = false) private String billingPeriod = "/project";
    @Column(columnDefinition = "TEXT") private String description;
    @Column(name = "features_json", nullable = false, columnDefinition = "TEXT") private String featuresJson = "[]";
    @Column(name = "is_highlighted", nullable = false) private boolean highlighted;
    @Column(name = "cta_text", nullable = false) private String ctaText = "Get Started";
    @Column(name = "cta_url", nullable = false) private String ctaUrl = "/contact";
    @Column(name = "sort_order", nullable = false) private int sortOrder;
    @Column(nullable = false) private String status = "PUBLISHED";
    @Column(name = "deleted_at") private Instant deletedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public BigDecimal getPriceAmount() { return priceAmount; }
    public void setPriceAmount(BigDecimal priceAmount) { this.priceAmount = priceAmount; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public String getBillingPeriod() { return billingPeriod; }
    public void setBillingPeriod(String billingPeriod) { this.billingPeriod = billingPeriod; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getFeaturesJson() { return featuresJson; }
    public void setFeaturesJson(String featuresJson) { this.featuresJson = featuresJson; }
    public boolean isHighlighted() { return highlighted; }
    public void setHighlighted(boolean highlighted) { this.highlighted = highlighted; }
    public String getCtaText() { return ctaText; }
    public void setCtaText(String ctaText) { this.ctaText = ctaText; }
    public String getCtaUrl() { return ctaUrl; }
    public void setCtaUrl(String ctaUrl) { this.ctaUrl = ctaUrl; }
    public int getSortOrder() { return sortOrder; }
    public void setSortOrder(int sortOrder) { this.sortOrder = sortOrder; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getDeletedAt() { return deletedAt; }
    public void setDeletedAt(Instant deletedAt) { this.deletedAt = deletedAt; }
}
