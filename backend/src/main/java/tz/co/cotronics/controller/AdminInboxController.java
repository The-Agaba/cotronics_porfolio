package tz.co.cotronics.controller;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import tz.co.cotronics.dto.PageResponse;
import tz.co.cotronics.entity.AuditLog;
import tz.co.cotronics.entity.Inquiry;
import tz.co.cotronics.entity.NewsletterSubscriber;
import tz.co.cotronics.repository.AuditLogRepository;
import tz.co.cotronics.repository.InquiryRepository;
import tz.co.cotronics.repository.NewsletterSubscriberRepository;
import tz.co.cotronics.security.AuditService;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminInboxController {

    private final InquiryRepository inquiryRepo;
    private final NewsletterSubscriberRepository newsletterRepo;
    private final AuditLogRepository auditRepo;
    private final AuditService auditService;

    public AdminInboxController(InquiryRepository inquiryRepo, NewsletterSubscriberRepository newsletterRepo,
                                AuditLogRepository auditRepo, AuditService auditService) {
        this.inquiryRepo = inquiryRepo;
        this.newsletterRepo = newsletterRepo;
        this.auditRepo = auditRepo;
        this.auditService = auditService;
    }

    @GetMapping("/inquiries")
    public PageResponse<Inquiry> inquiries(@RequestParam(required = false) String q,
                                           @RequestParam(defaultValue = "0") int page,
                                           @RequestParam(defaultValue = "20") int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100));
        Page<Inquiry> res = (q != null && !q.isBlank())
            ? inquiryRepo.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrSubjectContainingIgnoreCaseOrderByCreatedAtDesc(q.trim(), q.trim(), q.trim(), pageable)
            : inquiryRepo.findAllByOrderByCreatedAtDesc(pageable);
        return new PageResponse<>(res.getContent(), res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
    }

    @PatchMapping("/inquiries/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public Inquiry updateInquiry(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Inquiry inq = inquiryRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Inquiry not found"));
        if (body.containsKey("read")) inq.setRead(Boolean.TRUE.equals(body.get("read")));
        if (body.containsKey("replyStatus")) inq.setReplyStatus(String.valueOf(body.get("replyStatus")));
        if (body.containsKey("adminNotes")) inq.setAdminNotes(String.valueOf(body.get("adminNotes")));
        auditService.log("UPDATE", "Inquiry", String.valueOf(id), "{}");
        return inquiryRepo.save(inq);
    }

    @DeleteMapping("/inquiries/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public ResponseEntity<?> deleteInquiry(@PathVariable Long id) {
        inquiryRepo.deleteById(id);
        auditService.log("DELETE", "Inquiry", String.valueOf(id), "{}");
        return ResponseEntity.noContent().build();
    }

    @GetMapping(value = "/inquiries/export", produces = "text/csv")
    public ResponseEntity<String> exportInquiries() {
        StringBuilder sb = new StringBuilder("ID,Name,Email,Phone,Subject,Status,CreatedAt\n");
        inquiryRepo.findAll().forEach(i -> sb.append(i.getId()).append(',')
            .append(csv(i.getName())).append(',')
            .append(csv(i.getEmail())).append(',')
            .append(csv(i.getPhone())).append(',')
            .append(csv(i.getSubject())).append(',')
            .append(csv(i.getReplyStatus())).append(',')
            .append(i.getCreatedAt()).append('\n'));
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=inquiries.csv")
            .contentType(MediaType.parseMediaType("text/csv"))
            .body(sb.toString());
    }

    @GetMapping("/newsletter")
    public PageResponse<NewsletterSubscriber> subscribers(@RequestParam(required = false) String q,
                                                          @RequestParam(defaultValue = "0") int page,
                                                          @RequestParam(defaultValue = "20") int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100));
        Page<NewsletterSubscriber> res = (q != null && !q.isBlank())
            ? newsletterRepo.findByEmailContainingIgnoreCaseOrderByCreatedAtDesc(q.trim(), pageable)
            : newsletterRepo.findAllByOrderByCreatedAtDesc(pageable);
        return new PageResponse<>(res.getContent(), res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
    }

    @PatchMapping("/newsletter/{id}/unsubscribe")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public NewsletterSubscriber unsubscribe(@PathVariable Long id) {
        NewsletterSubscriber sub = newsletterRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Subscriber not found"));
        sub.setActive(false);
        sub.setUnsubscribedAt(Instant.now());
        auditService.log("UNSUBSCRIBE", "NewsletterSubscriber", String.valueOf(id), "{}");
        return newsletterRepo.save(sub);
    }

    @GetMapping(value = "/newsletter/export", produces = "text/csv")
    public ResponseEntity<String> exportSubscribers() {
        StringBuilder sb = new StringBuilder("ID,Email,Active,CreatedAt\n");
        newsletterRepo.findAll().forEach(s -> sb.append(s.getId()).append(',')
            .append(csv(s.getEmail())).append(',')
            .append(s.isActive()).append(',')
            .append(s.getCreatedAt()).append('\n'));
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=subscribers.csv")
            .contentType(MediaType.parseMediaType("text/csv"))
            .body(sb.toString());
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public PageResponse<AuditLog> auditLogs(@RequestParam(defaultValue = "0") int page,
                                            @RequestParam(defaultValue = "30") int size) {
        var res = auditRepo.findAllByOrderByCreatedAtDesc(PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100)));
        return new PageResponse<>(res.getContent(), res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
    }

    private String csv(String v) {
        if (v == null) return "\"\"";
        return "\"" + v.replace("\"", "\"\"") + "\"";
    }
}
