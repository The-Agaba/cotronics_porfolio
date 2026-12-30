package tz.co.cotronics.entity;

import tz.co.cotronics.WhatsApp;

import jakarta.persistence.*;

@Entity
@Table(name = "contact_info")
public class ContactInfo extends BaseTimestampEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String phone;
    @Column(nullable = false) private String email;
    private String website;
    @Column(nullable = false) private String address;
    @Column(nullable = false) private String city;
    @Column(nullable = false) private String country;
    @Column(name = "map_embed_url", columnDefinition = "TEXT") private String mapEmbedUrl;
    @Column(name = "opening_hours") private String openingHours;
    @Column(name = "whatsapp_number") private String whatsappNumber;
    @Column(name = "branches_json", nullable = false, columnDefinition = "TEXT") private String branchesJson = "[]";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getMapEmbedUrl() { return mapEmbedUrl; }
    public void setMapEmbedUrl(String mapEmbedUrl) { this.mapEmbedUrl = mapEmbedUrl; }
    public String getOpeningHours() { return openingHours; }
    public void setOpeningHours(String openingHours) { this.openingHours = openingHours; }
    @com.fasterxml.jackson.annotation.JsonProperty(access = com.fasterxml.jackson.annotation.JsonProperty.Access.READ_ONLY)
    public String getWhatsappUrl() { return WhatsApp.contactLink(whatsappNumber); }
    public String getWhatsappNumber() { return whatsappNumber; }
    public void setWhatsappNumber(String whatsappNumber) { this.whatsappNumber = whatsappNumber; }
    public String getBranchesJson() { return branchesJson; }
    public void setBranchesJson(String branchesJson) { this.branchesJson = branchesJson; }
}
