package tz.co.cotronics.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "company_profile")
public class CompanyProfile extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String name;
    @Column(name = "short_name", nullable = false) private String shortName;
    @Column(nullable = false) private String tagline;
    @Column(nullable = false, columnDefinition = "TEXT") private String overview;
    @Column(nullable = false, columnDefinition = "TEXT") private String vision;
    @Column(nullable = false, columnDefinition = "TEXT") private String mission;
    @Column(name = "objectives_json", nullable = false, columnDefinition = "TEXT") private String objectivesJson = "[]";
    @Column(nullable = false, columnDefinition = "TEXT") private String history;
    @Column(name = "core_philosophy", nullable = false, columnDefinition = "TEXT") private String corePhilosophy;
    @Column(name = "founding_year") private Integer foundingYear;
    @Column(name = "registration_number") private String registrationNumber;
    @Column(name = "experience_years", nullable = false) private int experienceYears = 5;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getShortName() { return shortName; }
    public void setShortName(String shortName) { this.shortName = shortName; }
    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }
    public String getOverview() { return overview; }
    public void setOverview(String overview) { this.overview = overview; }
    public String getVision() { return vision; }
    public void setVision(String vision) { this.vision = vision; }
    public String getMission() { return mission; }
    public void setMission(String mission) { this.mission = mission; }
    public String getObjectivesJson() { return objectivesJson; }
    public void setObjectivesJson(String objectivesJson) { this.objectivesJson = objectivesJson; }
    public String getHistory() { return history; }
    public void setHistory(String history) { this.history = history; }
    public String getCorePhilosophy() { return corePhilosophy; }
    public void setCorePhilosophy(String corePhilosophy) { this.corePhilosophy = corePhilosophy; }
    public Integer getFoundingYear() { return foundingYear; }
    public void setFoundingYear(Integer foundingYear) { this.foundingYear = foundingYear; }
    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
    public int getExperienceYears() { return experienceYears; }
    public void setExperienceYears(int experienceYears) { this.experienceYears = experienceYears; }
}
