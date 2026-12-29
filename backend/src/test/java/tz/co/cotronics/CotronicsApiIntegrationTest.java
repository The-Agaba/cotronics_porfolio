package tz.co.cotronics;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tz.co.cotronics.portfolio.WebsitePreview;
import java.net.URI;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers(disabledWithoutDocker = true)
class CotronicsApiIntegrationTest {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
        .withDatabaseName("cotronics_test")
        .withUsername("test")
        .withPassword("test");

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
        registry.add("app.admin.seed-email", () -> "admin@co-tronicstechnology.co.tz");
        registry.add("app.admin.seed-password", () -> java.util.UUID.randomUUID().toString());
    }

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private WebsitePreview previews;

    @Test
    @WithMockUser(roles = "EDITOR")
    void savedWebsiteUsesServerPreviewAndProductHasNoLink() throws Exception {
        when(previews.image(URI.create("https://example.org/demo"))).thenReturn("https://example.org/social.jpg");
        String path = "/api/admin/content/portfolio";
        mockMvc.perform(post(path).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("""
            {"projectType":"WEBSITE","title":"Preview demo","summary":"A website",
             "liveUrl":"https://example.org/demo","previewImageUrl":"https://example.org/untrusted.png"}
            """)).andExpect(status().isOk());
        mockMvc.perform(get("/api/public/portfolio/preview-demo"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.projectType").value("WEBSITE"))
            .andExpect(jsonPath("$.previewImageUrl").value("https://example.org/social.jpg"));
        mockMvc.perform(post(path).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("""
            {"projectType":"PRODUCT","title":"Demo part","summary":"Enclosure",
             "mediaId":29,"liveUrl":"https://example.org/demo"}
            """)).andExpect(status().isOk());
        mockMvc.perform(get("/api/public/portfolio/demo-part"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.projectType").value("PRODUCT"))
            .andExpect(jsonPath("$.liveUrl").doesNotExist())
            .andExpect(jsonPath("$.mediaUrl").value("/api/public/media/seed/products/product-hero-assembly.png"));
        mockMvc.perform(post(path).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("""
            {"projectType":"PRODUCT","title":"Missing picture","summary":"Enclosure"}
            """)).andExpect(status().isBadRequest());
    }

    @Test
    void publicSiteBundleReturnsSeededCompanyAndBranding() throws Exception {
        mockMvc.perform(get("/api/public/site-bundle"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.company.shortName").value("CO-TRONICS"))
            .andExpect(jsonPath("$.branding.primaryColor").value("#AB1F23"))
            .andExpect(jsonPath("$.branding.secondaryColor").value("#041F3E"))
            .andExpect(jsonPath("$.services").isArray());
    }

    @Test
    void adminEndpointsRejectUnauthenticatedAccess() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void publicInquirySubmissionSucceeds() throws Exception {
        String body = """
            {"name":"Test Visitor","email":"visitor@example.com","phone":"+255700000000","subject":"3D Print Quote","message":"Need enclosure prototype"}
            """;
        mockMvc.perform(post("/api/public/inquiries")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.message").exists());
    }
}
