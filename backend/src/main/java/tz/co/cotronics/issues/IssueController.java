package tz.co.cotronics.issues;

import java.util.List;
import java.util.Map;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import tz.co.cotronics.config.RateLimitService;

@RestController
public class IssueController {
    private final SiteIssues issues;
    private final RateLimitService limits;

    public IssueController(SiteIssues issues, RateLimitService limits) {
        this.issues = issues;
        this.limits = limits;
    }

    @GetMapping("/api/admin/issues")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public List<Map<String,Object>> recent() { return issues.recent(); }

    enum Area { HOME, BLOG, TEAM, PORTFOLIO, SERVICES, CONTACT, ADMIN, LAUNCH, OTHER }
    enum Problem { RENDER, CONNECTION, SCRIPT, RESPONSE, IMAGE }
    record Report(Area area, Problem problem) {}

    @PostMapping("/api/public/issues")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void report(@RequestBody Report report, HttpServletRequest request) {
        if (report.area() != null && report.problem() != null && limits.allow("report:"+request.getRemoteAddr(),12,60)) {
            issues.record("Browser / " + report.area(), report.problem().name());
        }
    }
}
