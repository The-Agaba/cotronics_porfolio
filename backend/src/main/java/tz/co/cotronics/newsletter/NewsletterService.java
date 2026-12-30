package tz.co.cotronics.newsletter;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tz.co.cotronics.entity.BlogPost;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

@Service
public class NewsletterService {
    private final JdbcTemplate db;
    public NewsletterService(JdbcTemplate db) { this.db = db; }

    public void subscribe(String email) {
        db.update("""
            insert into newsletter_subscribers(email) values(?)
            on conflict(email) do update set is_active=true, unsubscribed_at=null,
              joined_at=now(), updated_at=now(), opt_out_key=gen_random_uuid()
            where not newsletter_subscribers.is_active
            """, email.strip().toLowerCase(Locale.ROOT));
    }

    @Transactional
    public void announce(BlogPost post) {
        queue("post:" + post.getId(), "BLOG", "New article: " + post.getTitle(),
            post.getExcerpt(), post.getId(), null, null);
    }

    @Transactional
    public int publish(UUID requestId, String subject, String body) {
        return queue("manual:" + requestId, "MANUAL", subject.strip(), body.strip(), null, null, null);
    }

    @Transactional
    public void queueDueLaunch() {
        db.query("""
            select * from launch l where arrives_at<=statement_timestamp() and arrives_at>statement_timestamp()-interval '30 days'
            and not exists (select 1 from newsletter where event_key='launch:'||l.campaign)
            for update
            """, r -> {
            UUID campaign = r.getObject("campaign",UUID.class);
            String title = r.getString("heading");
            queue("launch:" + campaign, "LAUNCH", "It’s here! " + title,
                title + " has arrived at CO-TRONICS.\n\n" + r.getString("description"),
                null, campaign, r.getTimestamp("arrives_at").toInstant());
        });
    }

    // Take a snapshot of eligible recipients atomically with publication.
    private int queue(String event, String kind, String subject, String body, Long postId, UUID campaign, Instant deadline) {
        var ids = db.query("""
            insert into newsletter(event_key,kind,subject,body,post_id) values(?,?,?,?,?)
            on conflict(event_key) do nothing returning id
            """, (r,n) -> r.getLong(1), event, kind, subject, body, postId);
        if (ids.isEmpty()) return 0;
        // Legacy one-time alerts remain separate. Those addresses never implicitly join the list.
        return db.update("""
            insert into newsletter_delivery(newsletter_id,subscriber_id)
            select ?,s.id from newsletter_subscribers s where s.is_active
            and s.joined_at<=coalesce(?::timestamptz, now())
            and not exists (select 1 from launch_alert a where a.campaign=? and a.email=s.email)
            """, ids.getFirst(), deadline == null ? null : Timestamp.from(deadline), campaign);
    }
}
