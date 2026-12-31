package tz.co.cotronics.seo;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnResource;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.HtmlUtils;
import tz.co.cotronics.entity.MediaAsset;
import tz.co.cotronics.entity.SeoMetadata;
import tz.co.cotronics.repository.*;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@ConditionalOnResource(resources = "classpath:/static/index.html")
public class SitePages {
    private record Page(String title, String summary, Long image, String external) {}

    private final String html;
    private final String base;
    private final SeoMetadataRepository seo;
    private final ServiceItemRepository services;
    private final PortfolioItemRepository projects;
    private final BlogPostRepository articles;
    private final MediaAssetRepository media;
    private final ObjectMapper mapper;

    public SitePages(@Value("classpath:/static/index.html") Resource entry, @Value("${app.site-url}") String base,
                     SeoMetadataRepository seo, ServiceItemRepository services, PortfolioItemRepository projects,
                     BlogPostRepository articles, MediaAssetRepository media, ObjectMapper mapper) throws IOException {
        this.html = entry.getContentAsString(StandardCharsets.UTF_8);
        this.base = base.replaceAll("/+$", "");
        this.seo = seo;
        this.projects = projects;
        this.services = services;
        this.articles = articles;
        this.media = media;
        this.mapper = mapper;
    }

    private Optional<Page> detail(String area, String slug) {
        return switch (area) {
            case "services" -> services.findBySlugAndDeletedAtIsNull(slug).filter(s -> "PUBLISHED".equals(s.getStatus()))
                .map(s -> new Page(s.getTitle(), s.getShortDescription(), s.getMediaId(), null));
            case "portfolio" -> projects.findBySlugAndDeletedAtIsNull(slug).filter(p -> "PUBLISHED".equals(p.getStatus()))
                .map(p -> new Page(p.getTitle(), p.getSummary(), p.getMediaId(), p.getPreviewImageUrl()));
            case "blog" -> articles.findBySlugAndDeletedAtIsNull(slug).filter(p -> "PUBLISHED".equals(p.getStatus()))
                .map(p -> new Page(p.getTitle(), p.getExcerpt(), p.getCoverMediaId(), null));
            default -> Optional.empty();
        };
    }

    private static final Map<String,String> LABELS = Map.ofEntries(
        Map.entry("home","CO-TRONICS TECHNOLOGY"), Map.entry("about","About us"), Map.entry("team","Our team"),
        Map.entry("portfolio","Portfolio and products"), Map.entry("contact","Contact us"), Map.entry("services","Services"),
        Map.entry("blog","Articles"), Map.entry("pricing","Pricing"), Map.entry("faq","Frequently asked questions"),
        Map.entry("privacy-policy","Privacy policy"), Map.entry("terms-conditions","Terms and conditions"),
        Map.entry("coming-soon","Coming soon"));

    private static String escape(String text) { return HtmlUtils.htmlEscape(text, "UTF-8"); }

    @GetMapping(value = {"/", "/{page:[a-zA-Z0-9_-]+}", "/services/{slug}", "/portfolio/{slug}", "/blog/{slug}", "/workspace/**"},
                produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> page(HttpServletRequest request, @PathVariable(required=false) String slug) throws IOException {
        String path = request.getRequestURI().replaceFirst("^/home-[2-8]$", "/").replaceFirst("^/blog-sidebar$", "/blog");
        String area = path.equals("/") ? "home" : path.split("/")[1];
        if ("workspace".equals(area) || "unsubscribe".equals(area)) return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore()).header("X-Robots-Tag","noindex, nofollow").body(html);

        Page item = slug == null ? null : detail(area, slug).orElse(null);
        boolean missing = !LABELS.containsKey(area) || (slug != null && item == null);
        var settings = seo.findByPageSlug(area);
        String heading = missing ? "Page not found" : item == null ? LABELS.get(area) : item.title();
        String title = (item == null && !missing ? settings.map(SeoMetadata::getMetaTitle) : Optional.<String>empty())
            .orElse(heading + " | CO-TRONICS TECHNOLOGY");
        String description = Optional.ofNullable(item == null ? null : item.summary())
            .or(() -> settings.map(SeoMetadata::getMetaDescription))
            .orElse("3D printing, electronics and software development in Dodoma, Tanzania.");
        String robots = missing || area.equals("coming-soon") ? "noindex, follow" :
            settings.map(SeoMetadata::getRobots).orElse("index, follow");
        Long id = item == null ? settings.map(SeoMetadata::getOgImageId).orElse(null) : item.image();
        String image = item == null ? null : item.external();
        if (image == null && id != null) image = media.findByIdAndDeletedAtIsNull(id).map(MediaAsset::getPublicUrl).orElse(null);
        if (image == null || image.isBlank()) image = "/api/public/media/seed/logo-dark.png";
        if (image.startsWith("/")) image = base + image;
        String url = base + path;
        String type = item != null && area.equals("blog") ? "Article" : "WebPage";
        String structured = mapper.writeValueAsString(Map.of("@context","https://schema.org","@type",type,
            "name",heading,"url",url,"description",description,"image",image,"publisher",
            Map.of("@type","Organization","name","CO-TRONICS TECHNOLOGY","url",base)))
            .replace("<","\\u003c");
        String tags = """
            <meta name="robots" content="%s">
            <link rel="canonical" href="%s">
            <meta property="og:title" content="%s">
            <meta property="og:description" content="%s">
            <meta property="og:url" content="%s">
            <meta property="og:type" content="%s">
            <meta property="og:image" content="%s">
            <meta name="twitter:card" content="summary_large_image">
            <script type="application/ld+json" id="page-schema">%s</script>
            """.formatted(escape(robots),escape(url),escape(title),escape(description),escape(url),
                type.equals("Article") ? "article" : "website",escape(image),structured);
        String excerpt = "<main><h1>" + escape(heading) + "</h1><p>" + escape(description) +
            "</p><a href=\"/services\">Services</a> · <a href=\"/portfolio\">Portfolio</a> · <a href=\"/blog\">Articles</a></main>";
        String document = html.replaceFirst("<title>[^<]*</title>", java.util.regex.Matcher.quoteReplacement("<title>"+escape(title)+"</title>"))
            .replaceFirst("<meta name=\"description\"[^>]*>", java.util.regex.Matcher.quoteReplacement(
                "<meta name=\"description\" content=\""+escape(description)+"\">"))
            .replace("</head>", tags + "</head>").replace("<div id=\"root\"></div>", "<div id=\"root\">"+excerpt+"</div>");
        return ResponseEntity.status(missing ? 404 : 200).contentType(MediaType.TEXT_HTML).body(document);
    }
}
