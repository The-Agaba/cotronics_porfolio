package tz.co.cotronics.security;

import jakarta.servlet.http.HttpServletRequest;
import java.net.URI;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.HexFormat;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class WorkspaceProxy {
    private final URI fingerprint;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(4)).build();
    private byte[] expected;
    private long expires, retryAfter;

    public WorkspaceProxy(@Value("${RAILWAY_ENVIRONMENT_ID:}") String railway,
                          @Value("${WORKSPACE_ORIGIN:}") String origin,
                          @Value("${app.site-url}") String site) {
        // Trust only the configured frontend, never a host supplied by a request.
        fingerprint = railway.isBlank() && origin.isBlank() ? null :
            URI.create(origin.isBlank() ? site : origin).resolve("/workspace-proof.sha256");
        if (fingerprint != null && (!"https".equals(fingerprint.getScheme()) || fingerprint.getHost() == null))
            throw new IllegalArgumentException("Workspace origin must use HTTPS");
    }

    public boolean reject(HttpServletRequest request) {
        if (fingerprint == null) return false;
        String proof = request.getHeader("X-Workspace-Proof");
        if (proof == null || !proof.matches("[a-f0-9]{64}")) return true;
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(proof.getBytes(StandardCharsets.US_ASCII));
            return !matches(digest);
        } catch (Exception e) {
            if (e instanceof InterruptedException) Thread.currentThread().interrupt();
            return true;
        }
    }

    synchronized boolean matches(byte[] digest) throws Exception {
        long now = System.currentTimeMillis();
        boolean current = expected != null && MessageDigest.isEqual(expected, digest);
        if (current && now < expires) return true;
        if (now < retryAfter) return false;
        retryAfter = now + 5000;
        var req = HttpRequest.newBuilder(fingerprint).timeout(Duration.ofSeconds(6))
            .header("Cache-Control","no-cache").GET().build();
        var res = http.send(req, HttpResponse.BodyHandlers.ofString());
        if (res.statusCode() != 200 || !res.body().matches("[a-f0-9]{64}")) return false;
        expected = HexFormat.of().parseHex(res.body());
        expires = now + 300000;
        return MessageDigest.isEqual(expected, digest);
    }
}
