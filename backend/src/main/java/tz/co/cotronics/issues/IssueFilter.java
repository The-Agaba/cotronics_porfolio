package tz.co.cotronics.issues;

import java.io.IOException;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerMapping;
import org.springframework.core.annotation.Order;

@Component
@Order(-110)
public class IssueFilter extends OncePerRequestFilter {
    private final SiteIssues issues;
    public IssueFilter(SiteIssues issues) { this.issues = issues; }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        try {
            chain.doFilter(request, response);
        } finally {
            int status = response.getStatus();
            Object pattern = request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
            if (status >= 400 && !request.getRequestURI().equals("/api/public/issues") &&
                !(status == 401 && request.getRequestURI().equals("/api/auth/me"))) {
                String route = pattern == null ? "Access or routing" : pattern.toString();
                String method = switch (request.getMethod()) {
                    case "GET", "POST", "DELETE", "PUT", "PATCH", "HEAD", "OPTIONS" -> request.getMethod();
                    default -> "OTHER";
                };
                Object category = request.getAttribute("issueType");
                issues.record(method+" "+route, status + (category == null ? "" : " · " + category));
            }
        }
    }
}
