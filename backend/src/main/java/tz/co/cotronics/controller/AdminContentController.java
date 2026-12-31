package tz.co.cotronics.controller;

import tz.co.cotronics.WhatsApp;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import tz.co.cotronics.dto.PageResponse;
import tz.co.cotronics.entity.*;
import tz.co.cotronics.portfolio.PortfolioService;
import tz.co.cotronics.repository.*;
import tz.co.cotronics.security.AuditService;
import tz.co.cotronics.security.HtmlSanitizerService;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import com.fasterxml.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/admin/content")
public class AdminContentController {

    private final ServiceItemRepository serviceRepo;
    private final PortfolioCategoryRepository portfolioCatRepo;
    private final PortfolioItemRepository portfolioRepo;
    private final PortfolioService portfolioService;
    private final PricingPlanRepository pricingRepo;
    private final TeamMemberRepository teamRepo;
    private final TestimonialRepository testimonialRepo;
    private final PartnerRepository partnerRepo;
    private final MediaAssetRepository mediaRepo;
    private final StatisticItemRepository statRepo;
    private final FaqItemRepository faqRepo;
    private final BlogCategoryRepository blogCatRepo;
    private final BlogPostRepository blogPostRepo;
    private final tz.co.cotronics.newsletter.NewsletterService newsletters;
    private final BlogCommentRepository blogCommentRepo;
    private final CareerOpeningRepository careerRepo;
    private final EventItemRepository eventRepo;
    private final HtmlSanitizerService sanitizer;
    private final AuditService auditService;
    private final ObjectMapper objectMapper;

    public AdminContentController(ServiceItemRepository serviceRepo, PortfolioCategoryRepository portfolioCatRepo,
                                  PortfolioItemRepository portfolioRepo, PortfolioService portfolioService, PricingPlanRepository pricingRepo,
                                  TeamMemberRepository teamRepo, TestimonialRepository testimonialRepo,
                                  PartnerRepository partnerRepo, MediaAssetRepository mediaRepo, StatisticItemRepository statRepo,
                                  FaqItemRepository faqRepo, BlogCategoryRepository blogCatRepo,
                                  BlogPostRepository blogPostRepo, BlogCommentRepository blogCommentRepo,
                                  tz.co.cotronics.newsletter.NewsletterService newsletters,
                                  CareerOpeningRepository careerRepo, EventItemRepository eventRepo,
                                  HtmlSanitizerService sanitizer, AuditService auditService, ObjectMapper objectMapper) {
        this.serviceRepo = serviceRepo;
        this.portfolioCatRepo = portfolioCatRepo;
        this.portfolioRepo = portfolioRepo;
        this.portfolioService = portfolioService;
        this.pricingRepo = pricingRepo;
        this.teamRepo = teamRepo;
        this.testimonialRepo = testimonialRepo;
        this.partnerRepo = partnerRepo;
        this.mediaRepo = mediaRepo;
        this.statRepo = statRepo;
        this.faqRepo = faqRepo;
        this.blogCatRepo = blogCatRepo;
        this.blogPostRepo = blogPostRepo;
        this.newsletters = newsletters;
        this.blogCommentRepo = blogCommentRepo;
        this.careerRepo = careerRepo;
        this.eventRepo = eventRepo;
        this.sanitizer = sanitizer;
        this.auditService = auditService;
        this.objectMapper = objectMapper;
    }

    // --- Services ---
    @GetMapping("/services")
    public PageResponse<ServiceItem> listServices(@RequestParam(required = false) String q,
                                                  @RequestParam(defaultValue = "0") int page,
                                                  @RequestParam(defaultValue = "20") int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100));
        Page<ServiceItem> res = (q != null && !q.isBlank())
            ? serviceRepo.findByDeletedAtIsNullAndTitleContainingIgnoreCaseOrderBySortOrderAsc(q.trim(), pageable)
            : serviceRepo.findByDeletedAtIsNullOrderBySortOrderAsc(pageable);
        return toPage(res);
    }

    @PostMapping("/services")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public ServiceItem saveService(@RequestBody ServiceItem req) {
        if (req.getTitle()==null || req.getTitle().isBlank()) throw new IllegalArgumentException("Enter a service title.");
        if (req.getId()!=null) {
            req.setSlug(serviceRepo.findById(req.getId()).orElseThrow(() -> new ResourceNotFoundException("Service not found")).getSlug());
        } else {
            String base = req.getTitle().toLowerCase(java.util.Locale.ROOT).replaceAll("[^a-z0-9]+","-").replaceAll("^-|-$","");
            if (base.isEmpty()) base="service";
            base=base.substring(0,Math.min(base.length(),125));
            String slug=base;
            for (int n=2;serviceRepo.existsBySlug(slug);n++) slug=base+"-"+n;
            req.setSlug(slug);
        }
        req.setFullDescription(sanitizer.sanitize(req.getFullDescription()));
        ServiceItem saved = serviceRepo.save(req);
        auditService.log("SAVE", "ServiceItem", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @DeleteMapping("/services/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public void deleteService(@PathVariable Long id) {
        ServiceItem s = serviceRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Service not found"));
        s.setDeletedAt(Instant.now());
        serviceRepo.save(s);
        auditService.log("DELETE", "ServiceItem", String.valueOf(id), "{}");
    }

    // --- Portfolio ---
    @GetMapping("/portfolio-categories")
    public List<PortfolioCategory> listPortfolioCategories() { return portfolioCatRepo.findAllByOrderBySortOrderAsc(); }

    @GetMapping("/portfolio")
    public PageResponse<PortfolioItem> listPortfolio(@RequestParam(required = false) String q,
                                                     @RequestParam(defaultValue = "0") int page,
                                                     @RequestParam(defaultValue = "20") int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100));
        Page<PortfolioItem> res = (q != null && !q.isBlank())
            ? portfolioRepo.findByDeletedAtIsNullAndTitleContainingIgnoreCaseOrderBySortOrderAsc(q.trim(), pageable)
            : portfolioRepo.findByDeletedAtIsNullOrderBySortOrderAsc(pageable);
        return toPage(res);
    }

    @PostMapping("/portfolio")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public PortfolioItem savePortfolio(@RequestBody PortfolioItem req) {
        PortfolioItem saved = portfolioService.save(req);
        auditService.log("SAVE", "PortfolioItem", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @DeleteMapping("/portfolio/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public void deletePortfolio(@PathVariable Long id) {
        PortfolioItem p = portfolioRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Portfolio item not found"));
        p.setDeletedAt(Instant.now());
        portfolioRepo.save(p);
        auditService.log("DELETE", "PortfolioItem", String.valueOf(id), "{}");
    }

    // --- Pricing ---
    @GetMapping("/pricing")
    public PageResponse<PricingPlan> listPricing(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return toPage(pricingRepo.findByDeletedAtIsNullOrderBySortOrderAsc(PageRequest.of(page, size)));
    }

    @PostMapping("/pricing")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public PricingPlan savePricing(@RequestBody PricingPlan req) {
        PricingPlan saved = pricingRepo.save(req);
        auditService.log("SAVE", "PricingPlan", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @DeleteMapping("/pricing/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public void deletePricing(@PathVariable Long id) {
        PricingPlan p = pricingRepo.findById(id).orElseThrow();
        p.setDeletedAt(Instant.now());
        pricingRepo.save(p);
        auditService.log("DELETE", "PricingPlan", String.valueOf(id), "{}");
    }

    // --- Team ---
    @GetMapping("/team")
    public PageResponse<TeamMember> listTeam(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return toPage(teamRepo.findByDeletedAtIsNullOrderBySortOrderAsc(PageRequest.of(page, size)));
    }

    @PostMapping("/team")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public TeamMember saveTeam(@RequestBody TeamMember req) {
        req.setSocialJson(normalizeTeamSocialLinks(req.getSocialJson()));
        TeamMember saved = teamRepo.save(req);
        auditService.log("SAVE", "TeamMember", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @DeleteMapping("/team/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public void deleteTeam(@PathVariable Long id) {
        TeamMember t = teamRepo.findById(id).orElseThrow();
        t.setDeletedAt(Instant.now());
        teamRepo.save(t);
        auditService.log("DELETE", "TeamMember", String.valueOf(id), "{}");
    }

    // --- Testimonials ---
    @GetMapping("/testimonials")
    public PageResponse<Testimonial> listTestimonials(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return toPage(testimonialRepo.findByDeletedAtIsNullOrderBySortOrderAsc(PageRequest.of(page, size)));
    }

    @PostMapping("/testimonials")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public Testimonial saveTestimonial(@RequestBody Testimonial req) {
        if (req.getPhotoId() == null) {
            throw new IllegalArgumentException("A client photo is required for every testimonial");
        }
        Testimonial saved = testimonialRepo.save(req);
        auditService.log("SAVE", "Testimonial", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @DeleteMapping("/testimonials/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public void deleteTestimonial(@PathVariable Long id) {
        Testimonial t = testimonialRepo.findById(id).orElseThrow();
        t.setDeletedAt(Instant.now());
        testimonialRepo.save(t);
        auditService.log("DELETE", "Testimonial", String.valueOf(id), "{}");
    }

    // --- Partners & Statistics ---
    @GetMapping("/partners")
    public List<Partner> listPartners(@RequestParam(defaultValue = "") String q) {
        String query = q.strip().toLowerCase(java.util.Locale.ROOT);
        return partnerRepo.findAllByOrderBySortOrderAsc().stream()
            .filter(p -> p.getName().toLowerCase(java.util.Locale.ROOT).contains(query)).toList();
    }

    @PostMapping("/partners")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public Partner savePartner(@RequestBody Partner req) {
        if (req.getName() == null || req.getName().isBlank() || req.getName().length() > 160)
            throw new IllegalArgumentException("Enter a partner name of up to 160 characters.");
        req.setName(req.getName().strip());
        String url = tz.co.cotronics.portfolio.WebsitePreview.website(req.getWebsiteUrl()).toString();
        if (url.length() > 300) throw new IllegalArgumentException("Use a link of up to 300 characters.");
        req.setWebsiteUrl(url);
        if (req.getLogoId() == null || mediaRepo.findByIdAndDeletedAtIsNull(req.getLogoId())
                .filter(m -> !m.isPortrait() && !m.isPlaceholder() && m.getMimeType().startsWith("image/")).isEmpty())
            throw new IllegalArgumentException("Choose or upload a partner logo.");
        Partner saved = partnerRepo.save(req);
        auditService.log("SAVE", "Partner", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @DeleteMapping("/partners/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public void deletePartner(@PathVariable Long id) { partnerRepo.deleteById(id); }

    @GetMapping("/statistics")
    public List<StatisticItem> listStats() { return statRepo.findAllByOrderBySortOrderAsc(); }

    @PostMapping("/statistics")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public StatisticItem saveStat(@RequestBody StatisticItem req) {
        StatisticItem saved = statRepo.save(req);
        auditService.log("SAVE", "StatisticItem", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @DeleteMapping("/statistics/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public void deleteStat(@PathVariable Long id) { statRepo.deleteById(id); }

    // --- FAQs ---
    @GetMapping("/faqs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public PageResponse<FaqItem> listFaqs(@RequestParam(defaultValue = "0") int page,
                                          @RequestParam(defaultValue = "30") int size,
                                          @RequestParam(defaultValue = "") String q) {
        return toPage(faqRepo.search(q.strip(),PageRequest.of(Math.max(0,page),Math.clamp(size,1,100))));
    }

    public record FaqInput(Long id, @NotBlank @Size(max=500) String question, @NotBlank String answer,
                           @Size(max=120) String category, @Min(0) Integer sortOrder,
                           @Pattern(regexp="PUBLISHED|DRAFT") String status) {}

    private FaqItem activeFaq(long id) {
        return faqRepo.findById(id).filter(f -> f.getDeletedAt()==null)
            .orElseThrow(() -> new ResourceNotFoundException("This FAQ is no longer available."));
    }

    @PostMapping("/faqs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    @org.springframework.transaction.annotation.Transactional
    public FaqItem saveFaq(@Valid @RequestBody FaqInput req) {
        FaqItem faq = req.id()==null ? new FaqItem() : activeFaq(req.id());
        faq.setQuestion(req.question().strip());
        faq.setAnswer(req.answer().strip());
        if (req.category()!=null) faq.setCategory(req.category().isBlank() ? "General" : req.category().strip());
        if (req.sortOrder()!=null) faq.setSortOrder(req.sortOrder());
        if (req.status()!=null) faq.setStatus(req.status());
        FaqItem saved = faqRepo.save(faq);
        auditService.log("SAVE", "FaqItem", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @DeleteMapping("/faqs/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    @org.springframework.transaction.annotation.Transactional
    public void deleteFaq(@PathVariable Long id) {
        FaqItem f = activeFaq(id);
        f.setDeletedAt(Instant.now());
        faqRepo.save(f);
        auditService.log("DELETE", "FaqItem", String.valueOf(id), "{}");
    }

    // --- Blog ---
    @GetMapping("/blog-categories")
    public List<BlogCategory> listBlogCategories() { return blogCatRepo.findAll(); }

    @GetMapping("/blog")
    public PageResponse<BlogPost> listBlog(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return toPage(blogPostRepo.findByDeletedAtIsNullOrderByCreatedAtDesc(PageRequest.of(page, size)));
    }

    @PostMapping("/blog")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    @org.springframework.transaction.annotation.Transactional
    public BlogPost saveBlog(@RequestBody BlogPost req) {
        if (req.getTitle() == null || req.getTitle().isBlank() || req.getTitle().length()>255 ||
                req.getTitle().matches("(?s).*[\r\n].*")) throw new IllegalArgumentException("Enter an article title on one line.");
        boolean published = "PUBLISHED".equals(req.getStatus());
        if (!published && !"DRAFT".equals(req.getStatus())) throw new IllegalArgumentException("Choose Draft or Published.");
        if (req.getExcerpt()==null) req.setExcerpt("");
        if (published && req.getExcerpt().isBlank()) throw new IllegalArgumentException("Add a short summary for newsletter readers.");
        BlogPost existing = req.getId()==null ? null : blogPostRepo.findById(req.getId())
            .filter(b -> b.getDeletedAt()==null).orElseThrow(() -> new ResourceNotFoundException("Article not found"));
        // Keep links sent to readers stable, even when a title changes.
        String slug = existing != null ? existing.getSlug() : req.getSlug();
        if (slug == null || slug.isBlank()) {
            slug = req.getTitle().toLowerCase(java.util.Locale.ROOT).replaceAll("[^a-z0-9]+","-")
                .replaceAll("(^-|-$)","");
            if (slug.isBlank()) slug = "article";
            slug = slug.substring(0, Math.min(160,slug.length()));
            if (blogPostRepo.existsBySlug(slug)) slug += "-" + java.util.UUID.randomUUID().toString().substring(0,8);
        }
        if (!slug.matches("[A-Za-z0-9_-]{1,180}")) throw new IllegalArgumentException("Use letters, numbers and hyphens for the article link.");
        if (existing == null && blogPostRepo.existsBySlug(slug)) throw new IllegalArgumentException("This article address is already in use.");
        req.setSlug(slug);
        req.setDeletedAt(null);
        if (req.getPublishedAt() == null && existing != null) req.setPublishedAt(existing.getPublishedAt());
        if (req.getPublishedAt() != null && req.getPublishedAt().isAfter(Instant.now()))
            throw new IllegalArgumentException("Choose a publication time no later than now.");
        req.setContentHtml(sanitizer.sanitize(req.getContentHtml()));
        if ("PUBLISHED".equals(req.getStatus()) && req.getCoverMediaId() == null) {
            throw new IllegalArgumentException("Published blog posts require a cover image");
        }
        if (req.getPublishedAt() == null && "PUBLISHED".equals(req.getStatus())) {
            req.setPublishedAt(Instant.now());
        }
        BlogPost saved = blogPostRepo.saveAndFlush(req);
        if (published) newsletters.announce(saved);
        auditService.log("SAVE", "BlogPost", String.valueOf(saved.getId()), "{}");
        return saved;
    }

    @DeleteMapping("/blog/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public void deleteBlog(@PathVariable Long id) {
        BlogPost p = blogPostRepo.findById(id).orElseThrow();
        p.setDeletedAt(Instant.now());
        blogPostRepo.save(p);
        auditService.log("DELETE","BlogPost",String.valueOf(id),"{}");
    }

    @GetMapping("/comments")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public List<BlogComment> listComments() { return blogCommentRepo.findAllByOrderByCreatedAtDesc(); }

    public record RemoveComment(@NotBlank @Size(max=300) String reason, @NotNull Long revision) {}

    @DeleteMapping("/comments/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public void removeComment(@PathVariable Long id, @Valid @RequestBody RemoveComment request) {
        BlogComment c = blogCommentRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Comment no longer available."));
        if (c.isDeleted() || request.revision() != c.getRevision())
            throw new IllegalArgumentException("This comment changed. Refresh before deleting.");
        c.remove(request.reason());
        blogCommentRepo.save(c);
        auditService.log("DELETE", "BlogComment", id.toString(), "{}");
    }

    // --- Careers & Events ---
    @GetMapping("/careers")
    public PageResponse<CareerOpening> listCareers(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return toPage(careerRepo.findByDeletedAtIsNullOrderByCreatedAtDesc(PageRequest.of(page, size)));
    }

    @PostMapping("/careers")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public CareerOpening saveCareer(@RequestBody CareerOpening req) { return careerRepo.save(req); }

    @DeleteMapping("/careers/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public void deleteCareer(@PathVariable Long id) {
        CareerOpening c = careerRepo.findById(id).orElseThrow();
        c.setDeletedAt(Instant.now());
        careerRepo.save(c);
    }

    @GetMapping("/events")
    public PageResponse<EventItem> listEvents(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return toPage(eventRepo.findByDeletedAtIsNullOrderByEventDateDesc(PageRequest.of(page, size)));
    }

    @PostMapping("/events")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public EventItem saveEvent(@RequestBody EventItem req) { return eventRepo.save(req); }

    @DeleteMapping("/events/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public void deleteEvent(@PathVariable Long id) {
        EventItem e = eventRepo.findById(id).orElseThrow();
        e.setDeletedAt(Instant.now());
        eventRepo.save(e);
    }

    private <T> PageResponse<T> toPage(Page<T> p) {
        return new PageResponse<>(p.getContent(), p.getNumber(), p.getSize(), p.getTotalElements(), p.getTotalPages());
    }

    private String normalizeTeamSocialLinks(String socialJson) {
        try {
            Map<String, Object> links = objectMapper.readValue(socialJson == null ? "{}" : socialJson, Map.class);
            Object whatsapp = links.get("whatsapp");
            links.put("whatsapp", WhatsApp.link(whatsapp instanceof String value ? value : null));
            for (String platform : List.of("whatsapp", "linkedin", "instagram")) {
                Object link = links.get(platform);
                if (link != null && !String.valueOf(link).isBlank() && !String.valueOf(link).startsWith("http")) {
                    throw new IllegalArgumentException("Team social links must use complete http or https URLs");
                }
            }
            return objectMapper.writeValueAsString(links);
        } catch (IllegalArgumentException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new IllegalArgumentException("Team social links must be valid");
        }
    }
}
