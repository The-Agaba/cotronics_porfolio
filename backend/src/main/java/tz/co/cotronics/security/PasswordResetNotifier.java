package tz.co.cotronics.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class PasswordResetNotifier {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetNotifier.class);

    private final JavaMailSender mailSender;
    private final boolean enabled;
    private final String from;

    public PasswordResetNotifier(JavaMailSender mailSender,
                                 @Value("${app.mail.enabled:false}") boolean enabled,
                                 @Value("${app.mail.from:no-reply@co-tronicstechnology.co.tz}") String from) {
        this.mailSender = mailSender;
        this.enabled = enabled;
        this.from = from;
    }

    public void sendChangeCode(String recipient, String code, boolean newAddress) {
        if (!enabled) throw new IllegalArgumentException("Email delivery is disabled. Contact the site administrator.");
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(recipient);
        message.setSubject("Verify your Cotronics email change");
        message.setText((newAddress ? "Confirm this new address" : "Authorize an email change")
            + " with code " + code + ". It expires in 10 minutes. Never share this code. If you did not request it, contact your administrator.");
        try {
            mailSender.send(message);
        } catch (org.springframework.mail.MailException e) {
            throw new IllegalArgumentException("Could not send verification mail. Try again later.");
        }
    }

    public void send(String recipient, String code) {
        if (!enabled) {
            log.warn("Password reset email is disabled. Configure ADMIN_MAIL_ENABLED and SMTP settings before using recovery in production.");
            return;
        }
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(recipient);
        message.setSubject("CO-TRONICS admin password reset code");
        message.setText("Your CO-TRONICS admin password reset code is " + code
            + ". It expires in 15 minutes. If you did not request this, you can ignore this email.");
        mailSender.send(message);
    }
}
