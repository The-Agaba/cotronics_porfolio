package tz.co.cotronics.controller;

import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tz.co.cotronics.repository.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/dashboard")
public class AdminDashboardController {

    private final ServiceItemRepository serviceRepo;
    private final PortfolioItemRepository portfolioRepo;
    private final BlogPostRepository blogRepo;
    private final InquiryRepository inquiryRepo;
    private final NewsletterSubscriberRepository newsletterRepo;
    private final MediaAssetRepository mediaRepo;
    private final TeamMemberRepository teamRepo;
    private final AuditLogRepository auditRepo;

    public AdminDashboardController(ServiceItemRepository serviceRepo, PortfolioItemRepository portfolioRepo,
                                    BlogPostRepository blogRepo, InquiryRepository inquiryRepo,
                                    NewsletterSubscriberRepository newsletterRepo, MediaAssetRepository mediaRepo,
                                    TeamMemberRepository teamRepo, AuditLogRepository auditRepo) {
        this.serviceRepo = serviceRepo;
        this.portfolioRepo = portfolioRepo;
        this.blogRepo = blogRepo;
        this.inquiryRepo = inquiryRepo;
        this.newsletterRepo = newsletterRepo;
        this.mediaRepo = mediaRepo;
        this.teamRepo = teamRepo;
        this.auditRepo = auditRepo;
    }

    @GetMapping
    public Map<String, Object> summary() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("servicesCount", serviceRepo.findByDeletedAtIsNullAndStatusOrderBySortOrderAsc("PUBLISHED").size());
        stats.put("portfolioCount", portfolioRepo.findByDeletedAtIsNullAndStatusOrderBySortOrderAsc("PUBLISHED").size());
        stats.put("blogPostsCount", blogRepo.findByDeletedAtIsNullAndStatusOrderByPublishedAtDesc("PUBLISHED").size());
        stats.put("teamCount", teamRepo.findByDeletedAtIsNullAndStatusOrderBySortOrderAsc("PUBLISHED").size());
        stats.put("unreadInquiries", inquiryRepo.countByReadFalse());
        stats.put("totalInquiries", inquiryRepo.count());
        stats.put("activeSubscribers", newsletterRepo.countByActiveTrue());
        stats.put("mediaCount", mediaRepo.findByDeletedAtIsNullOrderByCreatedAtDesc(PageRequest.of(0, 1)).getTotalElements());
        stats.put("recentActivity", auditRepo.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 10)).getContent());
        return stats;
    }
}
