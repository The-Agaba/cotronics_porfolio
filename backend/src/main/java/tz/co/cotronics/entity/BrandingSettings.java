package tz.co.cotronics.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "branding_settings")
public class BrandingSettings extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "logo_light_id") private Long logoLightId;
    @Column(name = "logo_dark_id") private Long logoDarkId;
    @Column(name = "favicon_id") private Long faviconId;
    @Column(name = "primary_color", nullable = false) private String primaryColor = "#AB1F23";
    @Column(name = "secondary_color", nullable = false) private String secondaryColor = "#041F3E";
    @Column(name = "accent_color", nullable = false) private String accentColor = "#F7921C";
    @Column(name = "hero_gradient", nullable = false) private String heroGradient;
    @Column(name = "text_heading_color", nullable = false) private String textHeadingColor = "#041F3E";
    @Column(name = "text_body_color", nullable = false) private String textBodyColor = "#4A5568";
    @Column(name = "bg_light_color", nullable = false) private String bgLightColor = "#F1F2F2";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getLogoLightId() { return logoLightId; }
    public void setLogoLightId(Long logoLightId) { this.logoLightId = logoLightId; }
    public Long getLogoDarkId() { return logoDarkId; }
    public void setLogoDarkId(Long logoDarkId) { this.logoDarkId = logoDarkId; }
    public Long getFaviconId() { return faviconId; }
    public void setFaviconId(Long faviconId) { this.faviconId = faviconId; }
    public String getPrimaryColor() { return primaryColor; }
    public void setPrimaryColor(String primaryColor) { this.primaryColor = primaryColor; }
    public String getSecondaryColor() { return secondaryColor; }
    public void setSecondaryColor(String secondaryColor) { this.secondaryColor = secondaryColor; }
    public String getAccentColor() { return accentColor; }
    public void setAccentColor(String accentColor) { this.accentColor = accentColor; }
    public String getHeroGradient() { return heroGradient; }
    public void setHeroGradient(String heroGradient) { this.heroGradient = heroGradient; }
    public String getTextHeadingColor() { return textHeadingColor; }
    public void setTextHeadingColor(String textHeadingColor) { this.textHeadingColor = textHeadingColor; }
    public String getTextBodyColor() { return textBodyColor; }
    public void setTextBodyColor(String textBodyColor) { this.textBodyColor = textBodyColor; }
    public String getBgLightColor() { return bgLightColor; }
    public void setBgLightColor(String bgLightColor) { this.bgLightColor = bgLightColor; }
}
