package tz.co.cotronics.security;

import jakarta.servlet.http.*;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.*;
import tz.co.cotronics.entity.AdminUser;
import tz.co.cotronics.repository.AdminUserRepository;

@Configuration
public class SessionGuard implements WebMvcConfigurer, HandlerInterceptor {
    private final AdminUserRepository users;
    public SessionGuard(AdminUserRepository users) { this.users = users; }

    public static String stamp(AdminUser user) {
        return UUID.nameUUIDFromBytes((user.getId()+":"+user.getEmail()+":"+user.getRole()+":"+user.getPasswordHash())
            .getBytes(StandardCharsets.UTF_8)).toString();
    }

    @Override public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(this).addPathPatterns("/api/admin/**","/api/auth/me","/api/auth/activity","/api/auth/alerts/**");
    }

    @Override public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) {
        HttpSession session = req.getSession(false);
        if (session == null || req.getUserPrincipal() == null) return true;
        Object stamp = session.getAttribute("accountStamp");
        if (stamp == null) return true;
        Long last = (Long) session.getAttribute("lastStaffAction");
        long now = System.currentTimeMillis();
        if (last == null || now - last >= 20 * 60_000L) {
            session.invalidate();
            res.setStatus(401);
            return false;
        }
        if (!"GET".equals(req.getMethod())) session.setAttribute("lastStaffAction", now);
        if (users.findByEmailIgnoreCase(req.getUserPrincipal().getName()).filter(AdminUser::isActive)
                .map(SessionGuard::stamp).filter(stamp::equals).isPresent()) return true;
        session.invalidate();
        res.setStatus(401);
        return false;
    }
}
