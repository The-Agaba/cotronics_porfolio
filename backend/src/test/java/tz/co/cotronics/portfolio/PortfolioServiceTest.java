package tz.co.cotronics.portfolio;

import org.junit.jupiter.api.Test;
import tz.co.cotronics.entity.MediaAsset;
import tz.co.cotronics.entity.PortfolioItem;
import tz.co.cotronics.repository.MediaAssetRepository;
import tz.co.cotronics.repository.PortfolioItemRepository;
import tz.co.cotronics.security.HtmlSanitizerService;

import java.net.InetAddress;
import java.net.URI;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PortfolioServiceTest {
    private final PortfolioItemRepository items = mock(PortfolioItemRepository.class);
    private final MediaAssetRepository media = mock(MediaAssetRepository.class);
    private final WebsitePreview previews = mock(WebsitePreview.class);
    private final PortfolioService service = new PortfolioService(items, media, new HtmlSanitizerService(), previews);
    private final URI link = URI.create("https://www.example.org/projects/one");

    @Test void readsSocialImagesAndResolvesRelativeLinks() {
        assertEquals(URI.create("https://www.example.org/share.jpg?a=1&b=2"),
            WebsitePreview.parseImage(link, """
                <html><head><meta name="twitter:image" content="/other.png">
                <meta content="../share.jpg?a=1&amp;b=2" property="og:image"></head></html>
                """));
        assertNull(WebsitePreview.parseImage(link, "<meta property='og:image' content='javascript:void(0)'>"));
        assertNull(WebsitePreview.parseImage(link, "<html></html>"));
        assertEquals(URI.create("https://www.example.org/main.webp"),
            WebsitePreview.parseImage(link, "<img src='/logo.png'><img class='hero-image' src='/main.webp'>"));
        assertNull(WebsitePreview.parseImage(link, "<img width='1200' src='http://localhost/private'>"));
    }

    @Test void excludesInvalidLinksAndInternalDestinations() throws Exception {
        for (String value : List.of("#", "file:///a", "https://user:pw@example.org", "https://127.0.0.1",
                "http://localhost", "http://example.org:8080", "javascript:void(0)")) {
            assertThrows(IllegalArgumentException.class, () -> WebsitePreview.website(value));
        }
        for (String ip : List.of("127.0.0.1", "10.0.0.1", "169.254.169.254", "100.64.1.5", "fd00::1", "::1")) {
            assertFalse(WebsitePreview.PublicDns.isPublic(InetAddress.getByName(ip)));
        }
        assertTrue(WebsitePreview.PublicDns.isPublic(InetAddress.getByName("93.184.216.34")));
    }

    private PortfolioItem project(String type) {
        PortfolioItem item = new PortfolioItem();
        item.setTitle("Test Build");
        item.setSummary("A project");
        item.setLiveUrl(link.toString());
        item.setProjectType(type);
        return item;
    }

    @Test void productRequiresAnImageAndClearsStaleLinkData() {
        PortfolioItem item = project("PRODUCT");
        item.setPreviewImageUrl("https://example.org/old.jpg");
        assertThrows(IllegalArgumentException.class, () -> service.save(item));
        MediaAsset asset = new MediaAsset();
        asset.setMimeType("image/webp");
        when(media.findByIdAndDeletedAtIsNull(8L)).thenReturn(Optional.of(asset));
        item.setMediaId(8L);
        service.save(item);
        assertNull(item.getLiveUrl());
        assertNull(item.getPreviewImageUrl());
        verifyNoInteractions(previews);
    }

    @Test void websiteUsesServerMetadataAndKeepsStableSlugOnEdit() {
        PortfolioItem item = project("WEBSITE");
        item.setId(1L);
        PortfolioItem old = project("PRODUCT");
        old.setSlug("original");
        when(items.findById(1L)).thenReturn(Optional.of(old));
        when(previews.image(link)).thenReturn("https://example.org/share.jpg");
        service.save(item);
        assertEquals("original", item.getSlug());
        assertEquals("https://example.org/share.jpg", item.getPreviewImageUrl());
        verify(items).save(item);
    }
}
