package tz.co.cotronics.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tz.co.cotronics.entity.*;
import tz.co.cotronics.dto.PricingNote;
import tz.co.cotronics.repository.*;
import tz.co.cotronics.security.AuditService;
import tz.co.cotronics.security.HtmlSanitizerService;

import java.util.List;
import java.util.Map;
import java.net.URI;

@RestController
@RequestMapping("/api/admin/settings")
public class AdminSettingsController {

    private static final Map<String, String> PLATFORM_ICONS = Map.ofEntries(
        Map.entry("facebook", "fab fa-facebook-f"),
        Map.entry("instagram", "fab fa-instagram"),
        Map.entry("linkedin", "fab fa-linkedin-in"),
        Map.entry("whatsapp", "fab fa-whatsapp"),
        Map.entry("youtube", "fab fa-youtube"),
        Map.entry("tiktok", "fab fa-tiktok"),
        Map.entry("x", "fab fa-x-twitter"),
        Map.entry("github", "fab fa-github"),
        Map.entry("telegram", "fab fa-telegram-plane"),
        Map.entry("website", "fas fa-globe")
    );

    private final CompanyProfileRepository companyRepo;
    private final BrandingSettingsRepository brandingRepo;
    private final ContactInfoRepository contactRepo;
    private final SocialLinkRepository socialRepo;
    private final NavigationItemRepository navRepo;
    private final PageSectionRepository sectionRepo;
    private final HeroSlideRepository heroRepo;
    private final SeoMetadataRepository seoRepo;
    private final LegalDocumentRepository legalRepo;
    private final SiteSettingRepository siteSettingRepo;
    private final HtmlSanitizerService sanitizer;
    private final AuditService auditService;

    public AdminSettingsController(CompanyProfileRepository companyRepo, BrandingSettingsRepository brandingRepo,
                                   ContactInfoRepository contactRepo, SocialLinkRepository socialRepo,
                                   NavigationItemRepository navRepo, PageSectionRepository sectionRepo,
                                   HeroSlideRepository heroRepo, SeoMetadataRepository seoRepo,
                                   LegalDocumentRepository legalRepo, SiteSettingRepository siteSettingRepo,
                                   HtmlSanitizerService sanitizer, AuditService auditService) {
        this.companyRepo = companyRepo;
        this.brandingRepo = brandingRepo;
        this.contactRepo = contactRepo;
        this.socialRepo = socialRepo;
        this.navRepo = navRepo;
        this.sectionRepo = sectionRepo;
        this.heroRepo = heroRepo;
        this.seoRepo = seoRepo;
        this.legalRepo = legalRepo;
        this.siteSettingRepo = siteSettingRepo;
        this.sanitizer = sanitizer;
        this.auditService = auditService;
    }

    @GetMapping("/company")
    public CompanyProfile getCompany() {
        return companyRepo.findAll().stream().findFirst().orElseThrow();
    }

    @PutMapping("/company")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public CompanyProfile updateCompany(@RequestBody CompanyProfile req) {
        CompanyProfile existing = companyRepo.findAll().stream().findFirst().orElseGet(CompanyProfile::new);
        existing.setName(req.getName());
        existing.setShortName(req.getShortName());
        existing.setTagline(req.getTagline());
        existing.setOverview(req.getOverview());
        existing.setVision(req.getVision());
        existing.setMission(req.getMission());
        existing.setObjectivesJson(req.getObjectivesJson());
        existing.setHistory(req.getHistory());
        existing.setCorePhilosophy(req.getCorePhilosophy());
        existing.setFoundingYear(req.getFoundingYear());
        existing.setRegistrationNumber(req.getRegistrationNumber());
        existing.setExperienceYears(req.getExperienceYears());
        CompanyProfile saved = companyRepo.save(existing);
        auditService.log("UPDATE", "CompanyProfile", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @GetMapping("/branding")
    public BrandingSettings getBranding() {
        return brandingRepo.findAll().stream().findFirst().orElseThrow();
    }

    @PutMapping("/branding")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public BrandingSettings updateBranding(@RequestBody BrandingSettings req) {
        BrandingSettings existing = brandingRepo.findAll().stream().findFirst().orElseGet(BrandingSettings::new);
        existing.setLogoLightId(req.getLogoLightId());
        existing.setLogoDarkId(req.getLogoDarkId());
        existing.setFaviconId(req.getFaviconId());
        existing.setPrimaryColor(req.getPrimaryColor());
        existing.setSecondaryColor(req.getSecondaryColor());
        existing.setAccentColor(req.getAccentColor());
        String gradient=req.getHeroGradient();
        if (!java.util.Objects.equals(existing.getHeroGradient(),gradient) &&
                (gradient==null || !gradient.matches("linear-gradient[(][0-9]{1,3}deg(, #[0-9a-fA-F]{6} [0-9]{1,3}%){2,6}[)]")))
            throw new IllegalArgumentException("Choose the banner colors and direction again.");
        existing.setHeroGradient(gradient);
        existing.setTextHeadingColor(req.getTextHeadingColor());
        existing.setTextBodyColor(req.getTextBodyColor());
        existing.setBgLightColor(req.getBgLightColor());
        BrandingSettings saved = brandingRepo.save(existing);
        auditService.log("UPDATE", "BrandingSettings", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @GetMapping("/contact")
    public ContactInfo getContact() {
        return contactRepo.findAll().stream().findFirst().orElseThrow();
    }

    @PutMapping("/contact")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ContactInfo updateContact(@RequestBody ContactInfo req) {
        ContactInfo existing = contactRepo.findAll().stream().findFirst().orElseGet(ContactInfo::new);
        existing.setPhone(req.getPhone());
        existing.setEmail(req.getEmail());
        existing.setWebsite(req.getWebsite());
        existing.setAddress(req.getAddress());
        existing.setCity(req.getCity());
        existing.setCountry(req.getCountry());
        if (req.getWhatsappNumber()==null || req.getWhatsappNumber().isBlank())
            throw new IllegalArgumentException("Enter a WhatsApp number.");
        existing.setMapEmbedUrl(MapLocation.embed(req.getMapEmbedUrl()));
        existing.setOpeningHours(req.getOpeningHours());
        existing.setWhatsappNumber(req.getWhatsappNumber());
        existing.setBranchesJson(req.getBranchesJson());
        ContactInfo saved = contactRepo.save(existing);
        auditService.log("UPDATE", "ContactInfo", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @GetMapping("/social")
    public List<SocialLink> listSocial() { return socialRepo.findAllByOrderBySortOrderAsc(); }

    @PostMapping("/social")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public SocialLink saveSocial(@RequestBody SocialLink req) {
        String platform = req.getPlatform() == null ? "" : req.getPlatform().trim().toLowerCase();
        if (!PLATFORM_ICONS.containsKey(platform)) {
            throw new IllegalArgumentException("Choose a supported platform");
        }
        if (req.getUrl() == null || req.getUrl().isBlank()) {
            throw new IllegalArgumentException("Enter a link for this platform");
        }
        try {
            URI link = URI.create(req.getUrl().trim());
            if (!List.of("http", "https").contains(link.getScheme()) || link.getHost() == null) {
                throw new IllegalArgumentException("Use a complete http or https URL");
            }
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Use a complete http or https URL");
        }
        req.setPlatform(platform.substring(0, 1).toUpperCase() + platform.substring(1));
        req.setUrl(req.getUrl().trim());
        req.setIconClass(PLATFORM_ICONS.get(platform));
        SocialLink saved = socialRepo.save(req);
        auditService.log("SAVE", "SocialLink", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @DeleteMapping("/social/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public void deleteSocial(@PathVariable Long id) {
        socialRepo.deleteById(id);
        auditService.log("DELETE", "SocialLink", String.valueOf(id), "{}");
    }

    @GetMapping("/navigation")
    public List<NavigationItem> listNav() { return navRepo.findAllByOrderByLocationAscSortOrderAsc(); }

    @PostMapping("/navigation")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public NavigationItem saveNav(@RequestBody NavigationItem req) {
        NavigationItem saved = navRepo.save(req);
        auditService.log("SAVE", "NavigationItem", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @DeleteMapping("/navigation/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public void deleteNav(@PathVariable Long id) {
        navRepo.deleteById(id);
        auditService.log("DELETE", "NavigationItem", String.valueOf(id), "{}");
    }

    private PageSection pricingNoteSection() {
        return sectionRepo.findByPageSlugAndSectionKey("pricing", "package_note")
            .orElseThrow(() -> new ResourceNotFoundException("Pricing note unavailable."));
    }

    @GetMapping("/pricing-note")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public PricingNote pricingNote() {
        return PricingNote.from(pricingNoteSection());
    }

    @PutMapping("/pricing-note")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    @org.springframework.transaction.annotation.Transactional
    public PricingNote updatePricingNote(@jakarta.validation.Valid @RequestBody PricingNote note) {
        PageSection section = pricingNoteSection();
        section.setTitle(note.heading().strip());
        section.setDescription(note.message().strip());
        section.setVisible(note.visible());
        auditService.log("UPDATE", "PricingNote", section.getSectionKey(), "{}");
        return PricingNote.from(section);
    }

    // The pricing note has its own access rules and validation.
    private boolean editableInSections(PageSection section) {
        return !("pricing".equals(section.getPageSlug()) && "package_note".equals(section.getSectionKey()));
    }

    @GetMapping("/sections")
    public List<PageSection> listSections() {
        return sectionRepo.findAllByOrderByPageSlugAscSortOrderAsc().stream()
            .filter(this::editableInSections).toList();
    }

    @PutMapping("/sections/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public PageSection updateSection(@PathVariable Long id, @RequestBody PageSection req) {
        PageSection existing = sectionRepo.findById(id).filter(this::editableInSections)
            .orElseThrow(() -> new ResourceNotFoundException("Section not found"));
        existing.setEyebrow(req.getEyebrow());
        existing.setTitle(req.getTitle());
        existing.setSubtitle(req.getSubtitle());
        existing.setDescription(req.getDescription());
        existing.setContentJson(req.getContentJson());
        existing.setMediaId(req.getMediaId());
        existing.setSortOrder(req.getSortOrder());
        existing.setVisible(req.isVisible());
        PageSection saved = sectionRepo.save(existing);
        auditService.log("UPDATE", "PageSection", String.valueOf(id), "{}");
        return saved;
    }

    @GetMapping("/hero")
    public List<HeroSlide> listHero() { return heroRepo.findAllByOrderBySortOrderAsc(); }

    @PostMapping("/hero")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public HeroSlide saveHero(@RequestBody HeroSlide req) {
        HeroSlide saved = heroRepo.save(req);
        auditService.log("SAVE", "HeroSlide", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @DeleteMapping("/hero/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public void deleteHero(@PathVariable Long id) {
        heroRepo.deleteById(id);
        auditService.log("DELETE", "HeroSlide", String.valueOf(id), "{}");
    }

    @GetMapping("/seo")
    public List<SeoMetadata> listSeo() { return seoRepo.findAll(); }

    @PostMapping("/seo")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public SeoMetadata saveSeo(@RequestBody SeoMetadata req) {
        SeoMetadata saved = seoRepo.save(req);
        auditService.log("SAVE", "SeoMetadata", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @GetMapping("/legal")
    public List<LegalDocument> listLegal() { return legalRepo.findAll(); }

    @PutMapping("/legal/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public LegalDocument updateLegal(@PathVariable Long id, @RequestBody LegalDocument req) {
        LegalDocument existing = legalRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Legal doc not found"));
        existing.setTitle(req.getTitle());
        existing.setContentHtml(sanitizer.sanitize(req.getContentHtml()));
        existing.setCopyrightText(req.getCopyrightText());
        LegalDocument saved = legalRepo.save(existing);
        auditService.log("UPDATE", "LegalDocument", String.valueOf(id), "{}");
        return saved;
    }

    @GetMapping("/site")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public List<SiteSetting> listSiteSettings() {
        return siteSettingRepo.findAll().stream().peek(s -> {
            if (s.isSecret() && s.getSettingValue() != null && !s.getSettingValue().isBlank()) {
                s.setSettingValue("********");
            }
        }).toList();
    }

    @PutMapping("/site")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public SiteSetting updateSiteSetting(@RequestBody SiteSetting req) {
        SiteSetting existing = siteSettingRepo.findBySettingKey(req.getSettingKey()).orElseGet(SiteSetting::new);
        existing.setSettingKey(req.getSettingKey());
        if (!"********".equals(req.getSettingValue())) {
            existing.setSettingValue(req.getSettingValue());
        }
        existing.setSecret(req.isSecret());
        SiteSetting saved = siteSettingRepo.save(existing);
        auditService.log("UPDATE", "SiteSetting", saved.getSettingKey(), "{}");
        return saved;
    }
}
