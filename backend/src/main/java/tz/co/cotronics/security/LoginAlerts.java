package tz.co.cotronics.security;

import jakarta.servlet.http.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.*;
import java.util.*;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import tz.co.cotronics.entity.AdminUser;

@Service
public class LoginAlerts {
    private final JdbcTemplate db;
    private final JavaMailSender mail;
    private final SecureRandom random = new SecureRandom();
    private final boolean enabled, secure;
    private final String from;

    public LoginAlerts(JdbcTemplate db, JavaMailSender mail,
            @Value("${app.mail.enabled:false}") boolean enabled,
            @Value("${server.servlet.session.cookie.secure:false}") boolean secure,
            @Value("${app.mail.from}") String from) {
        this.db = db;
        this.mail = mail;
        this.enabled = enabled;
        this.secure = secure;
        this.from = from;
    }

    static String digest(String token, AdminUser user) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(
                (SessionGuard.stamp(user) + ":" + token).getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }

    public void check(AdminUser user, HttpServletRequest req, HttpServletResponse res) {
        String name = "workspaceDevice";
        db.update("delete from workspace_devices where first_seen < now() - interval '30 days'");
        if (req.getCookies() != null) for (Cookie c : req.getCookies()) {
            if (name.equals(c.getName()) && c.getValue().matches("[a-f0-9]{64}") &&
                Boolean.TRUE.equals(db.queryForObject("select exists(select 1 from workspace_devices where user_id=? and token_hash=?)",
                    Boolean.class, user.getId(), digest(c.getValue(), user)))) return;
        }
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = HexFormat.of().formatHex(bytes);
        String ua = Objects.toString(req.getHeader("User-Agent"), "");
        String browser = ua.contains("Edg/") ? "Edge" : ua.contains("Firefox/") ? "Firefox" :
            ua.contains("Chrome/") ? "Chrome" : ua.contains("Safari/") ? "Safari" : "Unknown browser";
        db.update("insert into workspace_devices(user_id,token_hash,browser) values(?,?,?)",
            user.getId(), digest(token,user), browser);
        res.addHeader("Set-Cookie", ResponseCookie.from(name, token).httpOnly(true).secure(secure)
            .sameSite("Lax").path("/api/auth").maxAge(Duration.ofDays(30)).build().toString());
        if (!enabled) return;
        var msg = new SimpleMailMessage();
        msg.setTo(user.getEmail());
        msg.setFrom(from);
        msg.setSubject("New browser sign-in to your Cotronics workspace");
        msg.setText("A new browser signed in to your workspace (" + browser + ") at " +
            Instant.now().truncatedTo(java.time.temporal.ChronoUnit.SECONDS) +
            " UTC. If this was you, no action is needed. Otherwise, change your password immediately and contact your administrator.");
        Thread.startVirtualThread(() -> {
            try { mail.send(msg); }
            catch (RuntimeException e) {
                LoggerFactory.getLogger(LoginAlerts.class).warn("Login alert email failed. The workspace alert remains available.");
            }
        });
    }

    public List<Map<String,Object>> pending(Long id) {
        return db.queryForList("select browser, first_seen as created from workspace_devices where user_id=? and not acknowledged order by first_seen desc",id);
    }

    public void acknowledge(Long id) {
        db.update("update workspace_devices set acknowledged=true where user_id=? and not acknowledged",id);
    }
}
