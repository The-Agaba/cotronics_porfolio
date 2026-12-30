package tz.co.cotronics.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import tz.co.cotronics.entity.AdminUser;
import tz.co.cotronics.repository.AdminUserRepository;
import tz.co.cotronics.security.AuditService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUsersController {

    private final AdminUserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;
    private final tz.co.cotronics.config.RateLimitService limits;

    public AdminUsersController(AdminUserRepository userRepo, PasswordEncoder passwordEncoder, AuditService auditService, tz.co.cotronics.config.RateLimitService limits) {
        this.limits=limits;
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.auditService = auditService;
    }

    public record UserDto(Long id, String email, String fullName, String role, boolean active, String lastLoginAt) {}
    public record CreateUserReq(@NotBlank @Email String email, @NotBlank String fullName, @NotBlank @Size(min = 8) String password, @NotBlank String role) {}

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public List<UserDto> list() {
        return userRepo.findAll().stream()
            .map(u -> new UserDto(u.getId(), u.getEmail(), u.getFullName(), u.getRole(), u.isActive(),
                u.getLastLoginAt() != null ? u.getLastLoginAt().toString() : null))
            .toList();
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public UserDto create(@Valid @RequestBody CreateUserReq req) {
        if (userRepo.findByEmailIgnoreCase(req.email().trim()).isPresent()) {
            throw new IllegalArgumentException("Email already exists");
        }
        AdminUser u = new AdminUser();
        u.setEmail(req.email().trim().toLowerCase());
        u.setFullName(req.fullName().trim());
        u.setPasswordHash(passwordEncoder.encode(req.password()));
        String role = req.role().trim().toUpperCase();
        if (!List.of("EDITOR", "VIEWER").contains(role)) {
            throw new IllegalArgumentException("New users can only be Content Editors or Viewers");
        }
        u.setRole(role);
        u.setActive(true);
        AdminUser saved = userRepo.save(u);
        auditService.log("CREATE", "AdminUser", String.valueOf(saved.getId()), "{\"role\":\"" + saved.getRole() + "\"}");
        return new UserDto(saved.getId(), saved.getEmail(), saved.getFullName(), saved.getRole(), saved.isActive(), null);
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public UserDto toggle(@PathVariable Long id, Authentication auth) {
        AdminUser u = userRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (u.getEmail().equalsIgnoreCase(auth.getName())) {
            throw new IllegalArgumentException("You cannot suspend your own account");
        }
        if ("SUPER_ADMIN".equals(u.getRole())) {
            throw new IllegalArgumentException("The Super Admin account cannot be suspended here");
        }
        u.setActive(!u.isActive());
        AdminUser saved = userRepo.save(u);
        auditService.log("TOGGLE", "AdminUser", String.valueOf(id), "{\"active\":" + saved.isActive() + "}");
        return new UserDto(saved.getId(), saved.getEmail(), saved.getFullName(), saved.getRole(), saved.isActive(), null);
    }

    @PostMapping("/change-password")
    public Map<String, String> changeOwnPassword(@RequestBody Map<String, String> body, Authentication auth) {
        if (!limits.allow("change-password:"+auth.getName(), 6, 900))
            throw new IllegalArgumentException("Too many attempts. Try again in 15 minutes.");
        String currentPw = body.get("currentPassword");
        String newPw = body.get("newPassword");
        if (currentPw == null || currentPw.isBlank()) {
            throw new IllegalArgumentException("Enter your current password first");
        }
        if (newPw == null || newPw.length() < 8) {
            throw new IllegalArgumentException("Password must be at least 8 characters");
        }
        AdminUser u = userRepo.findByEmailIgnoreCase(auth.getName()).orElseThrow();
        if (!passwordEncoder.matches(currentPw, u.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }
        u.setPasswordResetTokenHash(null);
        u.setPasswordResetExpiresAt(null);
        u.setPasswordHash(passwordEncoder.encode(newPw));
        userRepo.save(u);
        auditService.log("CHANGE_PASSWORD", "AdminUser", String.valueOf(u.getId()), "{}");
        return Map.of("message", "Password updated");
    }
}
