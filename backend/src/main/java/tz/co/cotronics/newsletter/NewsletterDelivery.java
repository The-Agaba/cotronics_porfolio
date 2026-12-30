package tz.co.cotronics.newsletter;

import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import tz.co.cotronics.issues.SiteIssues;

@Service
@EnableScheduling
@ConditionalOnProperty(name="app.mail.enabled", havingValue="true")
public class NewsletterDelivery {
    private final NewsletterService newsletters;
    private final JdbcTemplate db;
    private final TransactionTemplate transaction;
    private final JavaMailSender mail;
    private final SiteIssues issues;
    private final String from;
    private final String site;

    public NewsletterDelivery(JdbcTemplate db, TransactionTemplate transaction, JavaMailSender mail, SiteIssues issues,
            NewsletterService newsletters,
            @Value("${app.mail.from}") String from, @Value("${app.site-url}") String site) {
        this.db = db;
        this.mail = mail;
        this.newsletters = newsletters;
        this.issues = issues;
        this.transaction = transaction;
        this.from = from;
        this.site = site.replaceAll("/+$", "");
    }
    private record Alert(UUID campaign, String email, String heading) {}

    @Scheduled(fixedDelay = 15000, initialDelayString = "${app.mail.initial-delay:5000}")
    public void sendDue() {
        if (mail instanceof org.springframework.mail.javamail.JavaMailSenderImpl smtp &&
            (smtp.getHost() == null || smtp.getHost().isBlank())) return;
        try {
            newsletters.queueDueLaunch();
            for (int i=0; i<50; ++i) {
                if (!Boolean.TRUE.equals(transaction.execute(status -> sendOne() || sendNewsletter()))) break;
            }
        } catch (RuntimeException error) {
            issues.record("Newsletter", "Could not process the email queue. Retrying shortly.");
        }
    }

    private boolean sendNewsletter() {
        var recipients = db.queryForList("""
            select d.newsletter_id,d.subscriber_id,n.subject,n.body,n.kind,n.created_at,
                s.email,s.opt_out_key,s.is_active and s.joined_at<=n.created_at as eligible,
                b.slug, b.status='PUBLISHED' and b.deleted_at is null as published
            from newsletter_delivery d join newsletter n on n.id=d.newsletter_id
            join newsletter_subscribers s on s.id=d.subscriber_id
            left join blog_posts b on b.id=n.post_id
            where d.sent_at is null and not d.skipped and d.retry_at<=now()
            order by d.retry_at,d.newsletter_id limit 1 for update of d skip locked
            """);
        if (recipients.isEmpty()) return false;
        var row = recipients.getFirst();
        Object issue = row.get("newsletter_id"), subscriber = row.get("subscriber_id");
        boolean blog = "BLOG".equals(row.get("kind"));
        if (!Boolean.TRUE.equals(row.get("eligible")) || (blog && !Boolean.TRUE.equals(row.get("published")))) {
            db.update("update newsletter_delivery set skipped=true where newsletter_id=? and subscriber_id=?", issue,subscriber);
            return true;
        }
        String link = blog ? "/blog/" + row.get("slug") : "LAUNCH".equals(row.get("kind")) ? "/coming-soon" : "/";
        var message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo((String)row.get("email"));
        message.setSubject((String)row.get("subject"));
        message.setText(row.get("body") + "\n\n" + (blog ? "Read the article" : "Visit CO-TRONICS") +
            "\n" + site + link + "\n\nUnsubscribe from CO-TRONICS updates\n" + site + "/unsubscribe#" + row.get("opt_out_key"));
        try {
            mail.send(message);
        } catch (org.springframework.mail.MailException failure) {
            db.update("""
                update newsletter_delivery set retry_at=now()+interval '1 minute'*least(60,(attempts+1)*5),
                attempts=attempts+1 where newsletter_id=? and subscriber_id=?
                """,issue,subscriber);
            issues.record("Newsletter", "Email delivery failed. Retry scheduled.");
            return true;
        }
        db.update("update newsletter_delivery set sent_at=now() where newsletter_id=? and subscriber_id=?",issue,subscriber);
        return true;
    }

    // Lock only one recipient at a time. Other instances can deliver the next alert.
    private boolean sendOne() {
        var due = db.query("""
            select * from launch_alert where due_at <= now() and retry_at <= now()
            order by due_at limit 1 for update skip locked
            """, (r,n) -> new Alert(r.getObject("campaign",UUID.class),r.getString("email"),r.getString("heading")));
        if (due.isEmpty()) return false;
        Alert alert = due.getFirst();
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(alert.email());
        message.setSubject("It’s here! " + alert.heading());
        message.setText(alert.heading() + " has arrived at CO-TRONICS.\n\nExplore our work at " + site +
            "\n\nYou asked for this one-time launch alert.");
        try {
            mail.send(message);
        } catch (org.springframework.mail.MailException failure) {
            db.update("""
                update launch_alert set retry_at=now()+interval '1 minute'*least(60,(attempts+1)*5),
                attempts=attempts+1 where campaign=? and email=?
                """, alert.campaign(), alert.email());
            issues.record("Launch notification", "Email delivery failed. Retry scheduled.");
            return false;
        }
        db.update("delete from launch_alert where campaign=? and email=?", alert.campaign(), alert.email());
        return true;
    }
}
