package tz.co.cotronics.launch;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import tz.co.cotronics.config.RateLimitService;
import tz.co.cotronics.security.AuditService;
import tz.co.cotronics.newsletter.NewsletterService;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;

@RestController
public class LaunchController {
    private final JdbcTemplate db;
    private final boolean mail;
    private final AuditService audit;
    private final RateLimitService limits;
    private final NewsletterService newsletters;

    public LaunchController(JdbcTemplate db, AuditService audit, RateLimitService limits, NewsletterService newsletters,
            @Value("${app.mail.enabled:false}") boolean enabled, @Value("${spring.mail.host:}") String host) {
        this.db = db;
        this.audit = audit;
        this.limits = limits;
        this.newsletters = newsletters;
        this.mail = enabled && !host.isBlank();
    }

    public record Launch(UUID campaign, long revision, String heading, String description,
                         Instant arrivesAt, Instant serverTime, boolean mailEnabled) {}
    public record Draft(@NotBlank @Size(max=120) @Pattern(regexp="[^\\r\\n]+") String heading,
                        @NotNull @Size(max=400) String description, @NotNull Instant arrivesAt,
                        @NotNull Long revision) {}
    public record Signup(@NotNull UUID campaign, @NotBlank @Email @Size(max=160) String email,
                         @AssertTrue(message="Confirm your newsletter subscription.") boolean consent) {}

    private Launch current(boolean lock) {
        return db.queryForObject("select * from launch where id=1" + (lock ? " for update" : ""),
            (r, n) -> new Launch(r.getObject("campaign", UUID.class), r.getLong("revision"), r.getString("heading"),
                r.getString("description"), r.getTimestamp("arrives_at").toInstant(), Instant.now(), mail));
    }

    @GetMapping("/api/public/launch")
    public Launch launch() { return current(false); }

    @PutMapping("/api/admin/launch")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','EDITOR')")
    @Transactional
    public Launch update(@Valid @RequestBody Draft draft) {
        Launch old = current(true);
        if (draft.revision() != old.revision()) throw new IllegalArgumentException("Another editor changed the launch. Refresh before saving.");
        boolean next = !old.arrivesAt().isAfter(old.serverTime()) && draft.arrivesAt().isAfter(old.serverTime());
        if (next) newsletters.queueDueLaunch();
        UUID campaign = next ? UUID.randomUUID() : old.campaign();
        Timestamp date = Timestamp.from(draft.arrivesAt());
        db.update("update launch set campaign=?, heading=?, description=?, arrives_at=?, revision=revision+1 where id=1",
            campaign, draft.heading().strip(), draft.description().strip(), date);
        db.update("update launch_alert set heading=?,due_at=? where campaign=?", draft.heading().strip(), date, campaign);
        newsletters.queueDueLaunch();
        audit.log("UPDATE", "Coming Soon", "1", "{}");
        return current(false);
    }

    @PostMapping("/api/public/launch/notify")
    @Transactional
    public Map<String,String> subscribe(@Valid @RequestBody Signup request, HttpServletRequest http) {
        if (!limits.allow("launch:" + http.getRemoteAddr(), 5, 60)) throw new IllegalArgumentException("Please wait a minute and try again.");
        Launch item = current(true);
        if (!item.campaign().equals(request.campaign()) || !item.arrivesAt().isAfter(Instant.now()))
            throw new IllegalArgumentException("This countdown has changed. Refresh to see the latest launch.");
        newsletters.subscribe(request.email());
        return Map.of("message", mail ? "You’re subscribed. We’ll email you at launch." :
            "You’re subscribed. Email delivery is currently paused.");
    }
}
