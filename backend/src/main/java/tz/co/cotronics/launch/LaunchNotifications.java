package tz.co.cotronics.launch;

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
public class LaunchNotifications {
    private final JdbcTemplate db;
    private final TransactionTemplate transaction;
    private final JavaMailSender mail;
    private final SiteIssues issues;
    private final String from;
    private final String site;

    public LaunchNotifications(JdbcTemplate db, TransactionTemplate transaction, JavaMailSender mail, SiteIssues issues,
            @Value("${app.mail.from}") String from, @Value("${app.site-url}") String site) {
        this.db = db;
        this.mail = mail;
        this.issues = issues;
        this.transaction = transaction;
        this.from = from;
        this.site = site.replaceAll("/+$", "");
    }
    private record Alert(UUID campaign, String email, String heading) {}

    @Scheduled(fixedDelay = 15000, initialDelayString = "${app.mail.initial-delay:5000}")
    public void sendDue() {
        for (int i=0; i<30; ++i) {
            if (!Boolean.TRUE.equals(transaction.execute(status -> sendOne()))) break;
        }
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
