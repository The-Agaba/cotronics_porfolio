package tz.co.cotronics.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import tz.co.cotronics.config.RateLimitService;
import tz.co.cotronics.entity.AdminUser;
import tz.co.cotronics.repository.AdminUserRepository;
import tz.co.cotronics.security.AuditService;
import tz.co.cotronics.security.LoginAlerts;
import tz.co.cotronics.security.PasswordResetNotifier;

import java.time.Instant;
import java.time.Duration;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final LoginAlerts alerts;
    private final AuthenticationManager authenticationManager;
    private final AdminUserRepository adminUserRepository;
    private final RateLimitService rateLimitService;
    private final AuditService auditService;
    private final PasswordResetNotifier passwordResetNotifier;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom secureRandom = new SecureRandom();

    public AuthController(LoginAlerts alerts, AuthenticationManager authenticationManager,
                          AdminUserRepository adminUserRepository,
                          RateLimitService rateLimitService,
                          AuditService auditService,
                          PasswordResetNotifier passwordResetNotifier,
                          PasswordEncoder passwordEncoder) {
        this.alerts = alerts;
        this.authenticationManager = authenticationManager;
        this.adminUserRepository = adminUserRepository;
        this.rateLimitService = rateLimitService;
        this.auditService = auditService;
        this.passwordResetNotifier = passwordResetNotifier;
        this.passwordEncoder = passwordEncoder;
    }

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record ForgotPasswordRequest(@NotBlank @Email String email) {}
    public record ResetPasswordRequest(@NotBlank @Email String email,
                                       @NotBlank @jakarta.validation.constraints.Pattern(regexp = "\\d{6}") String code,
                                       @NotBlank @jakarta.validation.constraints.Size(min = 8, max = 128) String newPassword) {}
    public record AdminSessionDto(Long id, String email, String fullName, String role) {}

    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken token) {
        return Map.of("token", token.getToken());
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req,
                                   HttpServletRequest request,
                                   HttpServletResponse response) {
        String ip = request.getRemoteAddr();
        if (!rateLimitService.allow("login:" + ip, 10, 60)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .body(Map.of("status", 429, "message", "Too many login attempts. Please wait a minute."));
        }

        try {
            Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email().trim().toLowerCase(), req.password())
            );
            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(auth);
            SecurityContextHolder.setContext(context);

            HttpSession session = request.getSession(true);
            request.changeSessionId();
            session.setAttribute("lastStaffAction", System.currentTimeMillis());
            session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);

            AdminUser user = adminUserRepository.findByEmailIgnoreCase(auth.getName()).orElseThrow();
            session.setAttribute("accountStamp", tz.co.cotronics.security.SessionGuard.stamp(user));
            user.setLastLoginAt(Instant.now());
            adminUserRepository.save(user);

            alerts.check(user, request, response);
            auditService.log("LOGIN", "AdminUser", String.valueOf(user.getId()), "{}");
            return ResponseEntity.ok(new AdminSessionDto(user.getId(), user.getEmail(), user.getFullName(), user.getRole()));
        } catch (BadCredentialsException ex) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("status", 401, "message", "Invalid email or password"));
        }
    }

    @GetMapping("/alerts")
    public java.util.List<Map<String,Object>> alerts(Authentication auth) {
        return alerts.pending(adminUserRepository.findByEmailIgnoreCase(auth.getName()).orElseThrow().getId());
    }

    @PostMapping("/alerts/acknowledge")
    public ResponseEntity<Void> acknowledge(Authentication auth) {
        alerts.acknowledge(adminUserRepository.findByEmailIgnoreCase(auth.getName()).orElseThrow().getId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/activity")
    public ResponseEntity<Void> activity() { return ResponseEntity.noContent().build(); }

    @PostMapping("/logout")
    public Map<String, String> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
        return Map.of("message", "Logged out");
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest req,
                                                               HttpServletRequest request) {
        String genericMessage = "If that admin email exists, a reset code has been sent.";
        String ip = request.getRemoteAddr();
        if (!rateLimitService.allow("forgot-password:" + ip, 5, 60)) {
            return ResponseEntity.ok(Map.of("message", genericMessage));
        }
        adminUserRepository.findByEmailIgnoreCase(req.email().trim().toLowerCase()).ifPresent(user -> {
            if (!user.isActive()) {
                return;
            }
            String code = String.format("%06d", secureRandom.nextInt(1_000_000));
            Instant now = Instant.now();
            user.setPasswordResetTokenHash(hashToken(code));
            user.setPasswordResetRequestedAt(now);
            user.setPasswordResetExpiresAt(now.plus(Duration.ofMinutes(15)));
            adminUserRepository.save(user);
            passwordResetNotifier.send(user.getEmail(), code);
            auditService.log("PASSWORD_RESET_REQUEST", "AdminUser", String.valueOf(user.getId()), "{}");
        });
        return ResponseEntity.ok(Map.of("message", genericMessage));
    }

    @PostMapping("/reset-password")
    public Map<String, String> resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
        AdminUser user = adminUserRepository.findByEmailIgnoreCase(req.email().trim().toLowerCase())
            .orElseThrow(() -> new IllegalArgumentException("The reset code is invalid or expired"));
        if (user.getPasswordResetTokenHash() == null || user.getPasswordResetExpiresAt() == null
                || user.getPasswordResetExpiresAt().isBefore(Instant.now())
                || !MessageDigest.isEqual(user.getPasswordResetTokenHash().getBytes(StandardCharsets.UTF_8), hashToken(req.code()).getBytes(StandardCharsets.UTF_8))) {
            throw new IllegalArgumentException("The reset code is invalid or expired");
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        user.setPasswordResetTokenHash(null);
        user.setPasswordResetExpiresAt(null);
        user.setPasswordResetRequestedAt(null);
        adminUserRepository.save(user);
        auditService.log("PASSWORD_RESET", "AdminUser", String.valueOf(user.getId()), "{}");
        return Map.of("message", "Password reset successfully. You can now sign in.");
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("status", 401, "message", "Not authenticated"));
        }
        AdminUser user = adminUserRepository.findByEmailIgnoreCase(auth.getName()).orElseThrow();
        return ResponseEntity.ok(new AdminSessionDto(user.getId(), user.getEmail(), user.getFullName(), user.getRole()));
    }

    private String hashToken(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(digest.length * 2);
            for (byte item : digest) {
                hex.append(String.format("%02x", item));
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("Secure hashing is unavailable", ex);
        }
    }
}
