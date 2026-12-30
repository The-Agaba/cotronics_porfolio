package tz.co.cotronics.issues;

import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
public class LogsController {
    private final JdbcTemplate db;
    public LogsController(JdbcTemplate db) { this.db=db; }

    @GetMapping("/api/admin/logs")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Map<String,Object> logs(@RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="") String level, @RequestParam(defaultValue="") String source,
            @RequestParam(defaultValue="") String search) {
        var rows = db.queryForList("""
            WITH entries AS (
                SELECT created_at AS time, actor_email AS actor, entity_type AS area, action,
                    'Audit' AS source, id AS tie,
                    CASE WHEN action ~* 'ERROR|CRITICAL|FAIL' THEN 'Error'
                         WHEN action ~* 'WARN|DELETE|SUSPEND|TOGGLE' THEN 'Warning'
                         WHEN action ~* 'DEBUG' THEN 'Debug'
                         WHEN action ~* 'CREATE|SAVE|UPDATE|LOGIN|CHANGE|APPROVE|PUBLISH|UPLOAD' THEN 'Success'
                         ELSE 'Info' END AS level
                FROM audit_logs
                UNION ALL
                SELECT last_seen, 'System', area, problem || ' × ' || occurrences, 'System', 0, 'Error'
                FROM site_issues WHERE hour >= now() - interval '30 days'
            )
            SELECT time,actor,area,action,level FROM entries
            WHERE (?='' OR level=?) AND (?='' OR source=?)
                AND strpos(lower(concat_ws(' ',actor,area,replace(action,'_',' '))),lower(?))>0
            ORDER BY time DESC,tie DESC,area,action LIMIT 51 OFFSET ?
            """, level,level,source,source,search.trim(),Math.max(0L,page)*50);
        return Map.of("content",rows.stream().limit(50).toList(),"last",rows.size()<=50);
    }
}
