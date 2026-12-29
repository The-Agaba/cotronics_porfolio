package tz.co.cotronics.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import tz.co.cotronics.entity.AdminUser;
import tz.co.cotronics.repository.AdminUserRepository;

@Component
public class AdminSeedRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeedRunner.class);

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.seed-email:}")
    private String seedEmail;

    @Value("${app.admin.seed-password:}")
    private String seedPassword;

    @Value("${app.admin.seed-name:CO-TRONICS Super Admin}")
    private String seedName;

    public AdminSeedRunner(AdminUserRepository adminUserRepository, PasswordEncoder passwordEncoder) {
        this.adminUserRepository = adminUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (adminUserRepository.count() > 0) {
            return;
        }
        if (seedEmail == null || seedEmail.isBlank() || seedPassword == null || seedPassword.isBlank()) {
            log.warn("No admin users exist and ADMIN_SEED_EMAIL/ADMIN_SEED_PASSWORD are not set. Admin login will be unavailable until configured.");
            return;
        }
        AdminUser admin = new AdminUser();
        admin.setEmail(seedEmail.trim().toLowerCase());
        admin.setFullName(seedName);
        admin.setPasswordHash(passwordEncoder.encode(seedPassword));
        admin.setRole("SUPER_ADMIN");
        admin.setActive(true);
        adminUserRepository.save(admin);
        log.info("Seeded initial SUPER_ADMIN account from environment variables for {}", admin.getEmail());
    }
}
