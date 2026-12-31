package tz.co.cotronics.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tz.co.cotronics.config.RateLimitService;
import tz.co.cotronics.entity.*;
import tz.co.cotronics.dto.PricingNote;
import tz.co.cotronics.repository.*;
import tz.co.cotronics.storage.StorageService;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.function.Function;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final CompanyProfileRepository companyRepo;
    private final BrandingSettingsRepository brandingRepo;
    private final ContactInfoRepository contactRepo;
    private final SocialLinkRepository socialRepo;
    private final NavigationItemRepository navRepo;
    private final PageSectionRepository sectionRepo;
    private final HeroSlideRepository heroRepo;
    private final ServiceItemRepository serviceRepo;
    private final PortfolioCategoryRepository portfolioCatRepo;
    private final PortfolioItemRepository portfolioRepo;
    private final PricingPlanRepository pricingRepo;
    private final TeamMemberRepository teamRepo;
    private final TestimonialRepository testimonialRepo;
    private final PartnerRepository partnerRepo;
    private final StatisticItemRepository statRepo;
    private final FaqItemRepository faqRepo;
    private final BlogCategoryRepository blogCatRepo;
    private final BlogPostRepository blogPostRepo;
    private final BlogCommentRepository blogCommentRepo;
    private final CareerOpeningRepository careerRepo;
    private final EventItemRepository eventRepo;
    private final SeoMetadataRepository seoRepo;
    private final LegalDocumentRepository legalRepo;
    private final SiteSettingRepository settingRepo;
    private final MediaAssetRepository mediaRepo;
    private final InquiryRepository inquiryRepo;
    private final tz.co.cotronics.newsletter.NewsletterService newsletter;
    private final StorageService storageService;
    private final RateLimitService rateLimitService;

    public PublicController(CompanyProfileRepository companyRepo, BrandingSettingsRepository brandingRepo,
                            ContactInfoRepository contactRepo, SocialLinkRepository socialRepo,
                            NavigationItemRepository navRepo, PageSectionRepository sectionRepo,
                            HeroSlideRepository heroRepo, ServiceItemRepository serviceRepo,
                            PortfolioCategoryRepository portfolioCatRepo, PortfolioItemRepository portfolioRepo,
                            PricingPlanRepository pricingRepo, TeamMemberRepository teamRepo,
                            TestimonialRepository testimonialRepo, PartnerRepository partnerRepo,
                            StatisticItemRepository statRepo, FaqItemRepository faqRepo,
                            BlogCategoryRepository blogCatRepo, BlogPostRepository blogPostRepo,
                            BlogCommentRepository blogCommentRepo, CareerOpeningRepository careerRepo,
                            EventItemRepository eventRepo, SeoMetadataRepository seoRepo,
                            LegalDocumentRepository legalRepo, SiteSettingRepository settingRepo,
                            MediaAssetRepository mediaRepo, InquiryRepository inquiryRepo,
                            tz.co.cotronics.newsletter.NewsletterService newsletter, StorageService storageService,
                            RateLimitService rateLimitService) {
        this.companyRepo = companyRepo;
        this.brandingRepo = brandingRepo;
        this.contactRepo = contactRepo;
        this.socialRepo = socialRepo;
        this.navRepo = navRepo;
        this.sectionRepo = sectionRepo;
        this.heroRepo = heroRepo;
        this.serviceRepo = serviceRepo;
        this.portfolioCatRepo = portfolioCatRepo;
        this.portfolioRepo = portfolioRepo;
        this.pricingRepo = pricingRepo;
        this.teamRepo = teamRepo;
        this.testimonialRepo = testimonialRepo;
        this.partnerRepo = partnerRepo;
        this.statRepo = statRepo;
        this.faqRepo = faqRepo;
        this.blogCatRepo = blogCatRepo;
        this.blogPostRepo = blogPostRepo;
        this.blogCommentRepo = blogCommentRepo;
        this.careerRepo = careerRepo;
        this.eventRepo = eventRepo;
        this.seoRepo = seoRepo;
        this.legalRepo = legalRepo;
        this.settingRepo = settingRepo;
        this.mediaRepo = mediaRepo;
        this.inquiryRepo = inquiryRepo;
        this.newsletter = newsletter;
        this.storageService = storageService;
        this.rateLimitService = rateLimitService;
    }

    @GetMapping("/site-bundle")
    public Map<String, Object> siteBundle() {
        Map<Long, String> mediaUrls = mediaRepo.findAll().stream()
            .filter(m -> m.getDeletedAt() == null)
            .collect(Collectors.toMap(MediaAsset::getId, MediaAsset::getPublicUrl, (a, b) -> a));

        CompanyProfile company = companyRepo.findAll().stream().findFirst().orElse(null);
        BrandingSettings branding = brandingRepo.findAll().stream().findFirst().orElse(null);
        ContactInfo contact = contactRepo.findAll().stream().findFirst().orElse(null);

        Map<String, Object> brandingDto = new LinkedHashMap<>();
        if (branding != null) {
            brandingDto.put("logoLightUrl", mediaUrls.getOrDefault(branding.getLogoLightId(), ""));
            brandingDto.put("logoDarkUrl", mediaUrls.getOrDefault(branding.getLogoDarkId(), ""));
            brandingDto.put("faviconUrl", mediaUrls.getOrDefault(branding.getFaviconId(), ""));
            brandingDto.put("primaryColor", branding.getPrimaryColor());
            brandingDto.put("secondaryColor", branding.getSecondaryColor());
            brandingDto.put("accentColor", branding.getAccentColor());
            brandingDto.put("heroGradient", branding.getHeroGradient());
            brandingDto.put("textHeadingColor", branding.getTextHeadingColor());
            brandingDto.put("textBodyColor", branding.getTextBodyColor());
            brandingDto.put("bgLightColor", branding.getBgLightColor());
        }

        boolean maintenanceMode = settingRepo.findBySettingKey("maintenance_mode")
            .map(s -> "true".equalsIgnoreCase(s.getSettingValue())).orElse(false);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("company", company);
        result.put("branding", brandingDto);
        result.put("contact", contact);
        result.put("socialLinks", socialRepo.findByVisibleTrueOrderBySortOrderAsc());
        result.put("navigation", navRepo.findByVisibleTrueOrderByLocationAscSortOrderAsc());
        result.put("sections", sectionRepo.findByPageSlugAndVisibleTrueOrderBySortOrderAsc("home").stream()
            .map(s -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("sectionKey", s.getSectionKey());
                m.put("eyebrow", s.getEyebrow());
                m.put("title", s.getTitle());
                m.put("subtitle", s.getSubtitle());
                m.put("description", s.getDescription());
                m.put("contentJson", s.getContentJson());
                m.put("mediaUrl", mediaUrls.getOrDefault(s.getMediaId(), ""));
                m.put("sortOrder", s.getSortOrder());
                return m;
            }).toList());
        result.put("heroSlides", heroRepo.findByActiveTrueOrderBySortOrderAsc().stream()
            .map(h -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", h.getId());
                m.put("variant", h.getVariant());
                m.put("eyebrow", h.getEyebrow());
                m.put("heading", h.getHeading());
                m.put("subheading", h.getSubheading());
                m.put("ctaPrimaryText", h.getCtaPrimaryText());
                m.put("ctaPrimaryUrl", h.getCtaPrimaryUrl());
                m.put("ctaSecondaryText", h.getCtaSecondaryText());
                m.put("ctaSecondaryUrl", h.getCtaSecondaryUrl());
                m.put("videoUrl", h.getVideoUrl());
                m.put("mediaUrl", mediaUrls.getOrDefault(h.getMediaId(), ""));
                return m;
            }).toList());
        result.put("services", serviceRepo.findByDeletedAtIsNullAndStatusOrderBySortOrderAsc("PUBLISHED").stream()
            .map(s -> mapService(s, mediaUrls)).toList());
        result.put("portfolioCategories", portfolioCatRepo.findAllByOrderBySortOrderAsc());
        result.put("portfolio", portfolioRepo.findByDeletedAtIsNullAndStatusOrderBySortOrderAsc("PUBLISHED").stream()
            .sorted(java.util.Comparator.comparingInt(PortfolioItem::getSortOrder).thenComparing(PortfolioItem::getId))
            .map(p -> mapPortfolio(p, mediaUrls)).toList());
        result.put("pricing", pricingRepo.findByDeletedAtIsNullAndStatusOrderBySortOrderAsc("PUBLISHED"));
        result.put("pricingNote", sectionRepo.findByPageSlugAndSectionKey("pricing", "package_note")
            .filter(PageSection::isVisible).map(PricingNote::from).orElse(null));
        result.put("team", teamRepo.findByDeletedAtIsNullAndStatusOrderBySortOrderAsc("PUBLISHED").stream()
            .map(t -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", t.getId());
                m.put("name", t.getName());
                m.put("role", t.getRole());
                m.put("bio", t.getBio());
                m.put("socialJson", t.getSocialJson());
                m.put("photoUrl", mediaUrls.getOrDefault(t.getPhotoId(), ""));
                return m;
            }).toList());
        result.put("testimonials", testimonialRepo.findByDeletedAtIsNullAndApprovedTrueOrderBySortOrderAsc().stream()
            .map(t -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", t.getId());
                m.put("authorName", t.getAuthorName());
                m.put("role", t.getRole());
                m.put("company", t.getCompany());
                m.put("quote", t.getQuote());
                m.put("rating", t.getRating());
                m.put("photoUrl", mediaUrls.getOrDefault(t.getPhotoId(), ""));
                return m;
            }).toList());
        result.put("partners", partnerRepo.findByVisibleTrueOrderBySortOrderAsc().stream()
            .map(p -> Map.of(
                "id", p.getId(),
                "name", p.getName(),
                "websiteUrl", p.getWebsiteUrl() != null ? p.getWebsiteUrl() : "#",
                "logoUrl", mediaUrls.getOrDefault(p.getLogoId(), "")
            )).toList());
        result.put("statistics", statRepo.findByVisibleTrueOrderBySortOrderAsc());
        result.put("faqs", faqRepo.findByDeletedAtIsNullAndStatusOrderBySortOrderAscIdAsc("PUBLISHED"));
        result.put("blogCategories", blogCatRepo.findAll());
        result.put("blogPosts", blogPostRepo.findByDeletedAtIsNullAndStatusOrderByPublishedAtDesc("PUBLISHED").stream()
            .map(b -> mapBlogPost(b, mediaUrls)).toList());
        result.put("careers", careerRepo.findByDeletedAtIsNullAndStatusOrderByCreatedAtDesc("PUBLISHED"));
        result.put("events", eventRepo.findByDeletedAtIsNullAndStatusOrderByEventDateDesc("PUBLISHED").stream()
            .map(e -> Map.of(
                "id", e.getId(),
                "title", e.getTitle(),
                "eventDate", e.getEventDate() != null ? e.getEventDate().toString() : "",
                "venue", e.getVenue() != null ? e.getVenue() : "",
                "description", e.getDescription(),
                "mediaUrl", mediaUrls.getOrDefault(e.getMediaId(), "")
            )).toList());
        result.put("seo", seoRepo.findAll().stream().collect(Collectors.toMap(SeoMetadata::getPageSlug, Function.identity(), (a, b) -> a)));
        result.put("legal", legalRepo.findAll().stream().collect(Collectors.toMap(LegalDocument::getDocType, Function.identity(), (a, b) -> a)));
        result.put("maintenanceMode", maintenanceMode);
        return result;
    }

    @GetMapping("/services/{slug}")
    public Map<String, Object> serviceDetail(@PathVariable String slug) {
        ServiceItem s = serviceRepo.findBySlugAndDeletedAtIsNull(slug)
            .filter(item -> "PUBLISHED".equals(item.getStatus()))
            .orElseThrow(() -> new ResourceNotFoundException("Service not found"));
        Map<Long, String> mediaUrls = mediaRepo.findAll().stream()
            .collect(Collectors.toMap(MediaAsset::getId, MediaAsset::getPublicUrl, (a, b) -> a));
        return mapService(s, mediaUrls);
    }

    @GetMapping("/portfolio/{slug}")
    public Map<String, Object> portfolioDetail(@PathVariable String slug) {
        PortfolioItem p = portfolioRepo.findBySlugAndDeletedAtIsNull(slug)
            .filter(item -> "PUBLISHED".equals(item.getStatus()))
            .orElseThrow(() -> new ResourceNotFoundException("Portfolio item not found"));
        Map<Long, String> mediaUrls = mediaRepo.findAll().stream()
            .collect(Collectors.toMap(MediaAsset::getId, MediaAsset::getPublicUrl, (a, b) -> a));
        return mapPortfolio(p, mediaUrls);
    }

    @GetMapping("/posts")
    public Map<String, Object> posts(@RequestParam(required = false) String q,
                                     @RequestParam(defaultValue = "0") int page,
                                     @RequestParam(defaultValue = "9") int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50));
        var result = (q != null && !q.isBlank())
            ? blogPostRepo.findByDeletedAtIsNullAndStatusAndTitleContainingIgnoreCaseOrderByPublishedAtDesc("PUBLISHED", q.trim(), pageable)
            : blogPostRepo.findByDeletedAtIsNullAndStatusOrderByPublishedAtDesc("PUBLISHED", pageable);
        Map<Long, String> mediaUrls = mediaRepo.findAll().stream()
            .collect(Collectors.toMap(MediaAsset::getId, MediaAsset::getPublicUrl, (a, b) -> a));
        return Map.of(
            "items", result.getContent().stream().map(b -> mapBlogPost(b, mediaUrls)).toList(),
            "page", result.getNumber(),
            "totalPages", result.getTotalPages(),
            "totalItems", result.getTotalElements()
        );
    }

    @GetMapping("/posts/{slug}")
    public Map<String, Object> postDetail(@PathVariable String slug,
            @CookieValue(name="commenter", required=false) String token, jakarta.servlet.http.HttpServletResponse response) {
        BlogPost p = blogPostRepo.findBySlugAndDeletedAtIsNull(slug)
            .filter(item -> "PUBLISHED".equals(item.getStatus()))
            .orElseThrow(() -> new ResourceNotFoundException("Article not found"));
        Map<Long, String> mediaUrls = mediaRepo.findAll().stream()
            .collect(Collectors.toMap(MediaAsset::getId, MediaAsset::getPublicUrl, (a, b) -> a));
        Map<String, Object> dto = mapBlogPost(p, mediaUrls);
        response.setHeader("Cache-Control", "private, no-store");
        String owner = ownerHash(token);
        dto.put("comments", blogCommentRepo.visible(p.getId(), owner).stream().map(c -> Map.of(
            "id", c.getId(), "authorName", c.getAuthorName(), "commentText", c.displayText(owner), "deleted", c.isDeleted(),
            "createdAt", c.getCreatedAt(), "approved", c.isApproved(), "mine", !c.isDeleted() && c.ownedBy(owner))).toList());
        return dto;
    }

    public record InquiryRequest(
        @NotBlank @Size(max = 160) String name,
        @NotBlank @Email @Size(max = 160) String email,
        @NotBlank @Size(max = 80) String phone,
        @NotBlank @Size(max = 255) String subject,
        @NotBlank @Size(max = 4000) String message,
        String sourcePage,
        String website // honeypot field
    ) {}

    @PostMapping("/inquiries")
    public ResponseEntity<?> submitInquiry(@Valid @RequestBody InquiryRequest req, HttpServletRequest request) {
        if (req.website() != null && !req.website().isBlank()) {
            return ResponseEntity.ok(Map.of("message", "Thank you for contacting CO-TRONICS TECHNOLOGY."));
        }
        if (!rateLimitService.allow("inquiry:" + request.getRemoteAddr(), 5, 60)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .body(Map.of("status", 429, "message", "Too many requests. Please try again shortly."));
        }
        Inquiry inq = new Inquiry();
        inq.setName(req.name().trim());
        inq.setEmail(req.email().trim().toLowerCase());
        inq.setPhone(req.phone().trim());
        inq.setSubject(req.subject().trim());
        inq.setMessage(req.message().trim());
        inq.setSourcePage(req.sourcePage() != null ? req.sourcePage() : "contact");
        inquiryRepo.save(inq);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(Map.of("message", "Your inquiry has been received. Our Dodoma team will respond shortly."));
    }

    public record NewsletterRequest(@NotBlank @Email @Size(max = 160) String email, String website) {}

    @PostMapping("/newsletter/subscribe")
    public ResponseEntity<?> subscribe(@Valid @RequestBody NewsletterRequest req, HttpServletRequest request) {
        if (req.website() != null && !req.website().isBlank()) {
            return ResponseEntity.ok(Map.of("message", "Subscribed successfully."));
        }
        if (!rateLimitService.allow("newsletter:" + request.getRemoteAddr(), 5, 60)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .body(Map.of("status", 429, "message", "Too many requests. Please try again shortly."));
        }
        newsletter.subscribe(req.email());
        return ResponseEntity.ok(Map.of("message", "Thank you for subscribing to CO-TRONICS updates!"));
    }

    public record CommentRequest(
        @NotBlank @Size(max = 160) String authorName,
        @NotBlank @Email @Size(max = 160) String authorEmail,
        @Size(max = 255) String website,
        @NotBlank @Size(max = 2000) String commentText,
        String hpField
    ) {}

    @PostMapping("/posts/{slug}/comments")
    public ResponseEntity<?> submitComment(@PathVariable String slug, @Valid @RequestBody CommentRequest req, HttpServletRequest request,
            @CookieValue(name="commenter", required=false) String token) {
        if (req.hpField() != null && !req.hpField().isBlank()) {
            return ResponseEntity.ok(Map.of("message", "Comment submitted."));
        }
        if (!rateLimitService.allow("comment:" + request.getRemoteAddr(), 5, 60)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .body(Map.of("status", 429, "message", "Too many requests."));
        }
        BlogPost post = publishedPost(slug);
        if (ownerHash(token) == null) token = UUID.randomUUID().toString();
        BlogComment c = new BlogComment();
        c.setOwnerHash(ownerHash(token));
        c.setPostId(post.getId());
        c.setAuthorName(req.authorName().trim());
        c.setAuthorEmail(req.authorEmail().trim().toLowerCase());
        c.setWebsite(req.website());
        c.setCommentText(req.commentText().trim());
        c.setApproved(true);
        blogCommentRepo.save(c);
        var cookie = org.springframework.http.ResponseCookie.from("commenter", token)
            .httpOnly(true).secure(secureCookies || request.isSecure()).sameSite("Strict")
            .path("/api/public/posts").maxAge(java.time.Duration.ofDays(365)).build();
        return ResponseEntity.status(HttpStatus.CREATED).header("Set-Cookie", cookie.toString())
            .body(Map.of("message", "Comment published."));
    }

    @org.springframework.beans.factory.annotation.Value("${server.servlet.session.cookie.secure:false}")
    private boolean secureCookies;

    private static String ownerHash(String token) {
        if (token == null || !token.matches("[a-f0-9-]{36}")) return null;
        try {
            var digest = java.security.MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(token.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        } catch (java.security.NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }

    private BlogPost publishedPost(String slug) {
        return blogPostRepo.findBySlugAndDeletedAtIsNull(slug).filter(p -> "PUBLISHED".equals(p.getStatus()))
            .orElseThrow(() -> new ResourceNotFoundException("Article not found"));
    }

    private BlogComment ownedComment(String slug, Long id, String token) {
        Long post = publishedPost(slug).getId();
        String owner = ownerHash(token);
        return blogCommentRepo.findById(id).filter(c -> !c.isDeleted() && post.equals(c.getPostId()) && c.ownedBy(owner))
            .orElseThrow(() -> new ResourceNotFoundException("This comment is no longer available to edit."));
    }

    public record EditComment(@NotBlank @Size(max=2000) String commentText) {}

    @PutMapping("/posts/{slug}/comments/{id}")
    public Map<String, String> updateComment(@PathVariable String slug, @PathVariable Long id,
            @CookieValue(name="commenter", required=false) String token, @Valid @RequestBody EditComment edit) {
        BlogComment comment = ownedComment(slug, id, token);
        comment.setCommentText(edit.commentText().trim());
        comment.setApproved(true);
        blogCommentRepo.save(comment);
        return Map.of("message", "Comment updated.");
    }

    @DeleteMapping("/posts/{slug}/comments/{id}")
    public Map<String, String> deleteComment(@PathVariable String slug, @PathVariable Long id,
            @CookieValue(name="commenter", required=false) String token) {
        blogCommentRepo.delete(ownedComment(slug, id, token));
        return Map.of("message", "Comment deleted.");
    }

    @GetMapping("/media/{*path}")
    public ResponseEntity<Resource> serveMedia(@PathVariable String path) {
        String clean = path.startsWith("/") ? path.substring(1) : path;
        Resource resource = storageService.loadAsResource(clean);
        if (resource == null) {
            return ResponseEntity.notFound().build();
        }
        MediaType mt = MediaType.APPLICATION_OCTET_STREAM;
        String lower = clean.toLowerCase();
        if (lower.endsWith(".png")) mt = MediaType.IMAGE_PNG;
        else if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) mt = MediaType.IMAGE_JPEG;
        else if (lower.endsWith(".webp")) mt = MediaType.valueOf("image/webp");
        else if (lower.endsWith(".svg")) mt = MediaType.valueOf("image/svg+xml");
        else if (lower.endsWith(".pdf")) mt = MediaType.APPLICATION_PDF;

        return ResponseEntity.ok()
            .contentType(mt)
            .cacheControl(CacheControl.maxAge(7, TimeUnit.DAYS).cachePublic())
            .body(resource);
    }

    @org.springframework.beans.factory.annotation.Value("${app.site-url}")
    private String siteUrl;

    @GetMapping(value = "/robots.txt", produces = MediaType.TEXT_PLAIN_VALUE)
    public String robots() {
        return "User-agent: *\nDisallow: /workspace\nDisallow: /api/admin/\nDisallow: /api/auth/\nSitemap: "
            + siteUrl.replaceAll("/+$", "") + "/sitemap.xml\n";
    }

    @GetMapping(value = "/sitemap.xml", produces = MediaType.APPLICATION_XML_VALUE)
    public String sitemap() {
        String base = org.springframework.web.util.HtmlUtils.htmlEscape(siteUrl.replaceAll("/+$", ""));
        Set<String> hidden = seoRepo.findAll().stream().filter(s -> s.getRobots().toLowerCase(Locale.ROOT).contains("noindex"))
            .map(SeoMetadata::getPageSlug).collect(Collectors.toSet());
        StringBuilder sb = new StringBuilder("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        sb.append("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");
        for (String r : List.of("/", "/about", "/services", "/portfolio", "/team", "/pricing", "/faq", "/blog", "/contact")) {
            if (hidden.contains(r.equals("/") ? "home" : r.substring(1))) continue;
            sb.append("  <url><loc>").append(base).append(r).append("</loc></url>\n");
        }
        if (!hidden.contains("services")) serviceRepo.findByDeletedAtIsNullAndStatusOrderBySortOrderAsc("PUBLISHED")
            .forEach(s -> sb.append("  <url><loc>").append(base).append("/services/").append(org.springframework.web.util.UriUtils.encodePathSegment(s.getSlug(), java.nio.charset.StandardCharsets.UTF_8).replace("&","&amp;")).append("</loc></url>\n"));
        if (!hidden.contains("portfolio")) portfolioRepo.findByDeletedAtIsNullAndStatusOrderBySortOrderAsc("PUBLISHED")
            .forEach(p -> sb.append("  <url><loc>").append(base).append("/portfolio/").append(org.springframework.web.util.UriUtils.encodePathSegment(p.getSlug(), java.nio.charset.StandardCharsets.UTF_8).replace("&","&amp;")).append("</loc></url>\n"));
        if (!hidden.contains("blog")) blogPostRepo.findByDeletedAtIsNullAndStatusOrderByPublishedAtDesc("PUBLISHED")
            .forEach(b -> sb.append("  <url><loc>").append(base).append("/blog/").append(org.springframework.web.util.UriUtils.encodePathSegment(b.getSlug(), java.nio.charset.StandardCharsets.UTF_8).replace("&","&amp;")).append("</loc></url>\n"));
        sb.append("</urlset>");
        return sb.toString();
    }

    private Map<String, Object> mapService(ServiceItem s, Map<Long, String> mediaUrls) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", s.getId());
        m.put("title", s.getTitle());
        m.put("slug", s.getSlug());
        m.put("shortDescription", s.getShortDescription());
        m.put("fullDescription", s.getFullDescription());
        m.put("iconClass", s.getIconClass());
        m.put("featuresJson", s.getFeaturesJson());
        m.put("mediaUrl", mediaUrls.getOrDefault(s.getMediaId(), ""));
        m.put("sortOrder", s.getSortOrder());
        return m;
    }

    private Map<String, Object> mapPortfolio(PortfolioItem p, Map<Long, String> mediaUrls) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("title", p.getTitle());
        m.put("slug", p.getSlug());
        m.put("categoryId", p.getCategoryId());
        m.put("clientName", p.getClientName());
        m.put("completedDate", p.getCompletedDate());
        m.put("summary", p.getSummary());
        m.put("fullDescription", p.getFullDescription());
        boolean website = "WEBSITE".equals(p.getProjectType());
        m.put("projectType", p.getProjectType());
        m.put("liveUrl", website ? p.getLiveUrl() : null);
        m.put("previewImageUrl", website ? (p.isUseScreenshot() ? mediaUrls.get(p.getMediaId()) : p.getPreviewImageUrl()) : null);
        m.put("mediaUrl", mediaUrls.getOrDefault(p.getMediaId(), ""));
        m.put("sortOrder", p.getSortOrder());
        return m;
    }

    static Map<String, Object> mapBlogPost(BlogPost b, Map<Long, String> mediaUrls) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", b.getId());
        m.put("title", b.getTitle());
        m.put("slug", b.getSlug());
        m.put("categoryId", b.getCategoryId());
        m.put("authorName", b.getAuthorName());
        m.put("excerpt", b.getExcerpt());
        m.put("contentHtml", b.getContentHtml());
        m.put("tagsJson", b.getTagsJson());
        m.put("coverMediaUrl", mediaUrls.getOrDefault(b.getCoverMediaId(), ""));
        m.put("publishedAt", b.getPublishedAt() != null ? b.getPublishedAt().toString() : "");
        return m;
    }
}
