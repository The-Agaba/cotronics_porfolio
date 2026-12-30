package tz.co.cotronics.newsletter;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tz.co.cotronics.security.AuditService;

import java.util.Map;
import java.util.UUID;

@RestController
public class NewsletterController {
    private final JdbcTemplate db;
    private final NewsletterService service;
    private final AuditService audit;
    private final boolean enabled;

    public NewsletterController(JdbcTemplate db, NewsletterService service, AuditService audit,
        @Value("${app.mail.enabled:false}") boolean enabled, @Value("${spring.mail.host:}") String host) {
        this.db = db;
        this.service = service;
        this.audit = audit;
        this.enabled = enabled && !host.isBlank();
    }

    public record Letter(@NotNull UUID requestId, @NotBlank @Size(max=150) @Pattern(regexp="[^\\r\\n]+") String subject,
                         @NotBlank @Size(max=10000) String body) {}

    @GetMapping("/api/admin/newsletters")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    public Map<String,Object> overview() {
        return Map.of("enabled", enabled,
            "active", db.queryForObject("select count(*) from newsletter_subscribers where is_active",Long.class),
            "history", db.queryForList("""
                select n.subject, n.kind, n.created_at, count(d.subscriber_id) as recipients,
                count(d.sent_at) as sent, count(*) filter(where d.skipped) as skipped
                from newsletter n left join newsletter_delivery d on n.id=d.newsletter_id
                group by n.id having n.kind='MANUAL' or count(d.subscriber_id)>0
                order by n.created_at desc limit 25
                """));
    }

    @PostMapping("/api/admin/newsletters")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    @Transactional
    public Map<String,String> publish(@Valid @RequestBody Letter letter) {
        int count = service.publish(letter.requestId(), letter.subject(), letter.body());
        audit.log("PUBLISH","Newsletter",letter.requestId().toString(),"{}");
        return Map.of("message", count == 0 ? "No new deliveries were queued." :
            "Newsletter queued for " + count + (count == 1 ? " subscriber." : " subscribers."));
    }

    public record Unsubscribe(@NotNull UUID token) {}
    @PostMapping("/api/public/newsletter/unsubscribe")
    public Map<String,String> unsubscribe(@Valid @RequestBody Unsubscribe request) {
        int changed = db.update("""
            update newsletter_subscribers set is_active=false,unsubscribed_at=now(),updated_at=now()
            where opt_out_key=? and is_active
            """,request.token());
        return Map.of("message",changed == 1 ? "You have unsubscribed from CO-TRONICS emails." :
            "This link is no longer active. If you resubscribed, use your latest email.");
    }
}
