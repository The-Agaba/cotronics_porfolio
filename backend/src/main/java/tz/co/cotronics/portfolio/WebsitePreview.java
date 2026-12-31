package tz.co.cotronics.portfolio;

import org.apache.hc.client5.http.SystemDefaultDnsResolver;
import org.apache.hc.client5.http.classic.methods.HttpGet;
import org.apache.hc.client5.http.config.ConnectionConfig;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.client5.http.impl.io.PoolingHttpClientConnectionManagerBuilder;
import org.apache.hc.core5.util.Timeout;
import org.owasp.html.HtmlSanitizer;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

@Service
public class WebsitePreview {
    private static final int MAX_HEAD_BYTES = 256 * 1024;
    private final Semaphore slots = new Semaphore(4);

    public static URI website(String value) {
        try {
            if (value != null && value.length() <= 500) return publicLink(URI.create(value.trim()));
        } catch (IllegalArgumentException ignored) {
            // Do not include a submitted URL or its query string in error responses.
        }
        throw new IllegalArgumentException("Use a public website address starting with https:// or http://.");
    }

    private static URI publicLink(URI uri) {
        String host = uri.getHost() == null ? null : uri.getHost().toLowerCase(Locale.ROOT);
        boolean https = "https".equalsIgnoreCase(uri.getScheme());
        if (host == null || host.length() > 253 || !host.matches("(?i)[a-z0-9.-]+\\.[a-z]{2,63}")
            || host.endsWith(".local") || host.endsWith(".localhost") || uri.getRawUserInfo() != null
            || (!https && !"http".equalsIgnoreCase(uri.getScheme()))
            || (uri.getPort() != -1 && uri.getPort() != (https ? 443 : 80))) {
            throw new IllegalArgumentException();
        }
        return uri;
    }

    // Filter the actual addresses used by the socket, including every redirect.
    static final class PublicDns extends SystemDefaultDnsResolver {
        @Override public InetAddress[] resolve(String host) throws UnknownHostException {
            InetAddress[] addresses = super.resolve(host);
            for (InetAddress address : addresses) {
                if (!isPublic(address)) throw new UnknownHostException("Non-public address");
            }
            return addresses;
        }

        static boolean isPublic(InetAddress address) {
            if (address.isAnyLocalAddress() || address.isLoopbackAddress() || address.isLinkLocalAddress()
                || address.isSiteLocalAddress() || address.isMulticastAddress()) return false;
            byte[] raw = address.getAddress();
            int a = raw[0] & 255, b = raw[1] & 255, c = raw[2] & 255;
            if (raw.length == 16) {
                return (a & 0xe0) == 0x20 && !(a == 32 && (b == 2 || (b == 1 && (c < 2 || c == 13))));
            }
            return !(a == 0 || a >= 224 || (a == 100 && b >= 64 && b <= 127)
                || (a == 192 && (b == 0 || b == 88)) || (a == 198 && (b == 18 || b == 19 || b == 51))
                || (a == 203 && b == 0 && c == 113) || address.getHostAddress().equals("168.63.129.16"));
        }
    }

    // Only invoked on authenticated saves. Public requests never fetch a remote HTML page.
    public String image(URI page) {
        if (!slots.tryAcquire()) return null;
        FutureTask<String> task = new FutureTask<>(() -> {
            try {
                return fetch(page);
            } finally {
                slots.release();
            }
        });
        Thread.startVirtualThread(task);
        try {
            return task.get(5, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } catch (ExecutionException | TimeoutException ignored) {
            // Missing metadata and unreachable sites use the selected project image.
        }
        task.cancel(true);
        return null;
    }

    private String fetch(URI page) throws IOException {
        var dns = new PublicDns();
        var timeout = Timeout.ofSeconds(2);
        var manager = PoolingHttpClientConnectionManagerBuilder.create().setDnsResolver(dns)
            .setDefaultConnectionConfig(ConnectionConfig.custom().setConnectTimeout(timeout)
                .setSocketTimeout(timeout).build()).build();
        try (var client = HttpClients.custom().setConnectionManager(manager).disableRedirectHandling()
                .disableAutomaticRetries().disableCookieManagement().disableContentCompression().build()) {
            for (int hop = 0; hop <= 3; hop++) {
                var request = new HttpGet(publicLink(page));
                request.setHeader("Accept", "text/html");
                request.setHeader("Connection", "close");
                var response = client.executeOpen(null, request, null);
                try {
                    int code = response.getCode();
                    if (code >= 300 && code < 400 && response.containsHeader("Location")) {
                        page = page.resolve(response.getFirstHeader("Location").getValue());
                        continue;
                    }
                    var body = response.getEntity();
                    if (code != 200 || body == null || body.getContentType() == null
                        || !body.getContentType().toLowerCase(Locale.ROOT).startsWith("text/html")) return null;
                    byte[] head = body.getContent().readNBytes(MAX_HEAD_BYTES);
                    URI image = parseImage(page, new String(head, StandardCharsets.UTF_8));
                    if (image == null) return null;
                    dns.resolve(image.getHost());
                    return image.toASCIIString();
                } finally {
                    // Abort before closing so the client won't drain the rest of a large page.
                    request.cancel();
                    response.close();
                }
            }
        }
        return null;
    }

    static URI parseImage(URI page, String html) {
        Map<String, String> hints = new HashMap<>();
        HtmlSanitizer.sanitize(html, new HtmlSanitizer.Policy() {
            public void openDocument() {}
            public void closeDocument() {}
            public void text(String text) {}
            public void closeTag(String name) {}
            public void openTag(String name, List<String> attrs) {
                if ("img".equals(name)) {
                    String src = "";
                    boolean featured = false;
                    for (int i = 0; i + 1 < attrs.size(); i += 2) {
                        String value = attrs.get(i + 1);
                        switch (attrs.get(i)) {
                            case "src" -> src = value.trim();
                            case "id", "class" -> featured |= value.toLowerCase(Locale.ROOT)
                                .matches(".*(?:hero|banner|cover|featured).*");
                            case "width" -> featured |= value.matches("(?:[6-9][0-9]{2}|[1-9][0-9]{3})");
                        }
                    }
                    if (featured && !src.isBlank() && src.length() <= 2048) hints.putIfAbsent("featured-image", src);
                    return;
                }
                if (!"meta".equals(name) && !"link".equals(name)) return;
                String key = "", value = "";
                for (int i = 0; i + 1 < attrs.size(); i += 2) {
                    switch (attrs.get(i)) {
                        case "property", "name", "rel" -> key = attrs.get(i + 1).toLowerCase(Locale.ROOT);
                        case "content", "href" -> value = attrs.get(i + 1).trim();
                    }
                }
                if (!value.isEmpty() && value.length() <= 2048) hints.putIfAbsent(key, value);
            }
        });
        for (String key : List.of("og:image:secure_url", "og:image", "og:image:url", "twitter:image", "twitter:image:src", "image_src", "featured-image")) {
            if (!hints.containsKey(key)) continue;
            try {
                URI url = publicLink(page.resolve(hints.get(key)));
                if ("https".equalsIgnoreCase(url.getScheme())) return url;
            } catch (IllegalArgumentException ignored) {
                // Try the next metadata field.
            }
        }
        return null;
    }
}
