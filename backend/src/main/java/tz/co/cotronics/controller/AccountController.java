package tz.co.cotronics.controller;

import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import tz.co.cotronics.config.RateLimitService;
import tz.co.cotronics.entity.AdminUser;
import tz.co.cotronics.repository.AdminUserRepository;
import tz.co.cotronics.security.AuditService;
import tz.co.cotronics.security.PasswordResetNotifier;

@RestController
@RequestMapping("/api/admin/account")
public class AccountController {
    private final AdminUserRepository users;
    private final PasswordEncoder encoder;
    private final PasswordResetNotifier mail;
    private final RateLimitService limits;
    private final AuditService audit;
    private final java.time.Clock clock;
    private final SecureRandom random = new SecureRandom();
    private static final String KEY = "pendingEmailChange";

    @org.springframework.beans.factory.annotation.Autowired
    public AccountController(AdminUserRepository users, PasswordEncoder encoder, PasswordResetNotifier mail,
                             RateLimitService limits, AuditService audit) {
        this(users,encoder,mail,limits,audit,java.time.Clock.systemUTC());
    }

    AccountController(AdminUserRepository users, PasswordEncoder encoder, PasswordResetNotifier mail,
                             RateLimitService limits, AuditService audit, java.time.Clock clock) {
        this.clock=clock;
        this.users = users;
        this.encoder = encoder;
        this.mail = mail;
        this.limits = limits;
        this.audit = audit;
    }

    record Start(@NotBlank @Email @Size(max=150) String email, @NotBlank String currentPassword) {}
    record Verify(@NotBlank @Pattern(regexp="[0-9]{6}") String code) {}
    private record Pending(Long userId, String oldEmail, String target, String credentials, String digest,
                           boolean second, Instant expires, int attempts) {}

    private AdminUser account(Authentication auth) {
        return users.findByEmailIgnoreCase(auth.getName()).filter(AdminUser::isActive)
            .orElseThrow(() -> new IllegalArgumentException("Sign in again."));
    }

    private void issue(HttpSession session, AdminUser user, String target, boolean second) {
        String code = String.format(Locale.ROOT, "%06d", random.nextInt(1000000));
        session.removeAttribute(KEY);
        mail.sendChangeCode(second ? target : user.getEmail(), code, second);
        session.setAttribute(KEY, new Pending(user.getId(), user.getEmail(), target, tz.co.cotronics.security.SessionGuard.stamp(user),
            encoder.encode(code), second, clock.instant().plusSeconds(600), 5));
    }

    @PostMapping("/email")
    public Map<String,String> start(@Valid @RequestBody Start request, Authentication auth, HttpSession session) {
        synchronized (session) {
            AdminUser user = account(auth);
            if (!limits.allow("change-email:"+user.getId(), 5, 900))
                throw new IllegalArgumentException("Too many attempts. Try again in 15 minutes.");
            if (!encoder.matches(request.currentPassword(),user.getPasswordHash()))
                throw new IllegalArgumentException("Check your current password.");
            String target = request.email().toLowerCase(Locale.ROOT);
            if (users.findByEmailIgnoreCase(target).isPresent())
                throw new IllegalArgumentException("Choose a different email address.");
            issue(session, user, target, false);
            return Map.of("step","current");
        }
    }

    @PostMapping("/verify")
    public Map<String,String> verify(@Valid @RequestBody Verify request, Authentication auth, HttpSession session) {
        synchronized (session) {
            AdminUser user = account(auth);
            Pending p = (Pending)session.getAttribute(KEY);
            session.removeAttribute(KEY);
            if (p == null || !clock.instant().isBefore(p.expires()) || !p.userId().equals(user.getId())
                || !p.oldEmail().equals(user.getEmail()) || !p.credentials().equals(tz.co.cotronics.security.SessionGuard.stamp(user)))
                throw new IllegalArgumentException("Verification expired. Start again.");
            if (!encoder.matches(request.code(),p.digest())) {
                if (p.attempts()>1) session.setAttribute(KEY,new Pending(p.userId(),p.oldEmail(),p.target(),
                    p.credentials(),p.digest(),p.second(),p.expires(),p.attempts()-1));
                throw new IllegalArgumentException(p.attempts()>1 ? "Check the code and try again." : "Too many attempts. Start again.");
            }
            if (!p.second()) {
                issue(session,user,p.target(),true);
                return Map.of("step","new");
            }
            if (users.findByEmailIgnoreCase(p.target()).isPresent())
                throw new IllegalArgumentException("This address is no longer available.");
            user.setEmail(p.target());
            user.setPasswordResetTokenHash(null);
            user.setPasswordResetExpiresAt(null);
            users.saveAndFlush(user);
            session.invalidate();
            audit.log("CHANGE_EMAIL","AdminUser",user.getId().toString(),"{}");
            return Map.of("step","done");
        }
    }
}
