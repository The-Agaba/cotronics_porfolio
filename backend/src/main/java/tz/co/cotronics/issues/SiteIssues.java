package tz.co.cotronics.issues;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class SiteIssues {
    private static final Logger log = LoggerFactory.getLogger(SiteIssues.class);
    private final JdbcTemplate db;

    public SiteIssues(JdbcTemplate db) { this.db = db; }

    public void record(String area, String problem) {
        // Only route templates and fixed error categories. Never request or exception text.
        try {
            db.update("""
                insert into site_issues(area,problem) values(?,?)
                on conflict(hour,area,problem) do update
                set occurrences=site_issues.occurrences+1, last_seen=now()
                """,area,problem);
        } catch (RuntimeException unavailable) {
            log.warn("Unable to record site issue for {} ({})",area,problem);
        }
    }

    public List<Map<String,Object>> recent() {
        db.update("delete from site_issues where hour < now()-interval '30 days'");
        return db.queryForList("select area, problem, occurrences, last_seen from site_issues order by last_seen desc limit 50");
    }
}
