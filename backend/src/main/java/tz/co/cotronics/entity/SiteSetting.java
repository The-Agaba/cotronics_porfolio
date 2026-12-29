package tz.co.cotronics.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "site_settings")
public class SiteSetting extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "setting_key", nullable = false, unique = true) private String settingKey;
    @Column(name = "setting_value", columnDefinition = "TEXT") private String settingValue;
    @Column(name = "is_secret", nullable = false) private boolean secret;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSettingKey() { return settingKey; }
    public void setSettingKey(String settingKey) { this.settingKey = settingKey; }
    public String getSettingValue() { return settingValue; }
    public void setSettingValue(String settingValue) { this.settingValue = settingValue; }
    public boolean isSecret() { return secret; }
    public void setSecret(boolean secret) { this.secret = secret; }
}
