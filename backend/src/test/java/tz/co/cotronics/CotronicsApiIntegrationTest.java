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
        registry.add("app.mail.enabled", () -> "true");
        registry.add("app.mail.initial-delay", () -> "3600000");
        registry.add("spring.mail.host", () -> "mail.test");
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
        registry.add("app.admin.seed-email", () -> "admin@co-tronicstechnology.co.tz");
        registry.add("app.admin.seed-password", () -> java.util.UUID.randomUUID().toString());
    }

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private org.springframework.mail.javamail.JavaMailSender sender;

    @Autowired private tz.co.cotronics.newsletter.NewsletterDelivery delivery;
    @Autowired private org.springframework.jdbc.core.JdbcTemplate db;

    @Test
    @WithMockUser(roles = "SUPER_ADMIN")
    @org.springframework.transaction.annotation.Transactional
    void launchEditsRescheduleOneOptInAndDeliverOnce() throws Exception {
        var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        String path = "/api/admin/launch";
        var current = mapper.readTree(mockMvc.perform(get("/api/public/launch")).andReturn().getResponse().getContentAsString());
        String upcoming = """
            {"heading":"Device","description":"New release","arrivesAt":"2099-01-01T00:00:00Z","revision":%d}
            """.formatted(current.get("revision").asLong());
        var first = mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(path)
            .with(csrf()).contentType(MediaType.APPLICATION_JSON).content(upcoming)).andExpect(status().isOk()).andReturn();
        var active = mapper.readTree(first.getResponse().getContentAsString());
        for (int i=0;i<2;i++) mockMvc.perform(post("/api/public/launch/notify").contentType(MediaType.APPLICATION_JSON)
            .content("{\"email\":\"reader@example.org\",\"consent\":true,\"campaign\":\"" + active.get("campaign").asText() + "\"}"))
            .andExpect(status().isOk());
        delivery.sendDue();
        org.mockito.Mockito.verifyNoInteractions(sender);
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(path)
            .with(csrf()).contentType(MediaType.APPLICATION_JSON).content(upcoming)).andExpect(status().isBadRequest());
        String arrived = """
            {"heading":"Device","description":"New release","arrivesAt":"%s","revision":%d}
            """.formatted(java.time.Instant.now(),active.get("revision").asLong());
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(path)
            .with(csrf()).contentType(MediaType.APPLICATION_JSON).content(arrived)).andExpect(status().isOk());
        delivery.sendDue();
        delivery.sendDue();
        org.mockito.Mockito.verify(sender).send(org.mockito.ArgumentMatchers.any(org.springframework.mail.SimpleMailMessage.class));
        org.junit.jupiter.api.Assertions.assertEquals(1,db.queryForObject("select count(*) from launch",Integer.class));
        org.junit.jupiter.api.Assertions.assertEquals(0,db.queryForObject("select count(*) from launch_alert",Integer.class));
    }

    @Test
    @WithMockUser(roles = "EDITOR")
    @org.springframework.transaction.annotation.Transactional
    void onlyNewPublicationsNotifyAndNewsletterLinksWork() throws Exception {
        var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        String signup = "/api/public/newsletter/subscribe";
        mockMvc.perform(post(signup).contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"Test@EXAMPLE.org\"}"))
            .andExpect(status().isOk());
        mockMvc.perform(get("/api/admin/newsletter").param("q","test@example.org"))
            .andExpect(jsonPath("$.totalItems").value(1));
        String blog = "/api/admin/content/blog";
        var draft = mapper.createObjectNode().put("title","Sensors & IoT").put("excerpt","Ready for field testing.")
            .put("status","DRAFT").put("contentHtml","Testing in Dodoma");
        var saved = mockMvc.perform(post(blog).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(draft.toString()))
            .andExpect(status().isOk()).andReturn();
        draft.put("id", mapper.readTree(saved.getResponse().getContentAsString()).get("id").asLong());
        delivery.sendDue();
        org.mockito.Mockito.verifyNoInteractions(sender);
        draft.put("status","PUBLISHED").put("coverMediaId", db.queryForObject("select min(id) from media_assets",Long.class));
        for (String state : java.util.List.of("PUBLISHED","DRAFT","PUBLISHED")) {
            draft.put("status",state);
            mockMvc.perform(post(blog).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(draft.toString()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.slug").value("sensors-iot"));
        }
        delivery.sendDue();
        delivery.sendDue();
        var message = org.mockito.ArgumentCaptor.forClass(org.springframework.mail.SimpleMailMessage.class);
        org.mockito.Mockito.verify(sender).send(message.capture());
        var letter = message.getValue();
        org.junit.jupiter.api.Assertions.assertEquals("New article: Sensors & IoT",letter.getSubject());
        org.junit.jupiter.api.Assertions.assertEquals("test@example.org",letter.getTo()[0]);
        org.junit.jupiter.api.Assertions.assertTrue(letter.getText().contains("Ready for field testing."));
        String link = letter.getText().lines().filter(l -> l.contains("/blog/")).findFirst().orElseThrow();
        org.junit.jupiter.api.Assertions.assertTrue(URI.create(link).isAbsolute());
        org.junit.jupiter.api.Assertions.assertEquals("/blog/sensors-iot",URI.create(link).getPath());
        mockMvc.perform(get("/api/public/posts/sensors-iot")).andExpect(status().isOk());
        String token = letter.getText().split("#")[1];
        String manual = """
            {"subject":"Studio update","body":"Our new space","requestId":"%s"}
            """.formatted(java.util.UUID.randomUUID());
        for (int n=0; n<2; n++) mockMvc.perform(post("/api/admin/newsletters").with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(manual)).andExpect(status().isOk());
        mockMvc.perform(get("/api/admin/newsletters")).andExpect(jsonPath("$.active").value(1))
            .andExpect(jsonPath("$.history.length()").value(2));
        mockMvc.perform(post("/api/public/newsletter/unsubscribe").contentType(MediaType.APPLICATION_JSON)
            .content("{\"token\":\""+token+"\"}")).andExpect(status().isOk());
        delivery.sendDue();
        org.mockito.Mockito.verifyNoMoreInteractions(sender);
        mockMvc.perform(get("/api/admin/newsletters")).andExpect(jsonPath("$.active").value(0));
    }

    @Test
    @WithMockUser(roles="SUPER_ADMIN")
    @org.springframework.transaction.annotation.Transactional
    void manualNewsletterRetriesIndividuallyAndRecordsStatus() throws Exception {
        mockMvc.perform(post("/api/public/newsletter/subscribe").contentType(MediaType.APPLICATION_JSON)
            .content("{\"email\":\"manual@example.org\"}")).andExpect(status().isOk());
        mockMvc.perform(post("/api/admin/newsletters").with(csrf()).contentType(MediaType.APPLICATION_JSON).content("""
            {"subject":"Workshop","body":"Open for visitors","requestId":"%s"}
            """.formatted(java.util.UUID.randomUUID()))).andExpect(status().isOk());
        org.mockito.Mockito.doThrow(new org.springframework.mail.MailSendException("test")).doNothing().when(sender)
            .send(org.mockito.ArgumentMatchers.any(org.springframework.mail.SimpleMailMessage.class));
        delivery.sendDue();
        delivery.sendDue();
        mockMvc.perform(get("/api/admin/newsletters")).andExpect(jsonPath("$.history[0].sent").value(0));
        db.update("update newsletter_delivery set retry_at=now()");
        delivery.sendDue();
        mockMvc.perform(get("/api/admin/newsletters")).andExpect(jsonPath("$.history[0].sent").value(1));
        org.mockito.Mockito.verify(sender,org.mockito.Mockito.times(2)).send(org.mockito.ArgumentMatchers.any(org.springframework.mail.SimpleMailMessage.class));
    }

    @Test
    @WithMockUser(roles="SUPER_ADMIN")
    @org.springframework.transaction.annotation.Transactional
    void pricingNoteCanBeEditedAndHiddenWithoutChangingPackages() throws Exception {
        String path="/api/admin/settings/pricing-note";
        var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        String bundle="/api/public/site-bundle";
        var original=mockMvc.perform(get(bundle)).andExpect(jsonPath("$.pricingNote.message")
            .value("All listed prices are negotiable.")).andReturn();
        var note=mapper.createObjectNode().put("heading","Project estimates")
            .put("message","Ask about volume discounts.").put("visible",true);
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(path).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(note.toString())).andExpect(status().isOk());
        var changed=mockMvc.perform(get(bundle)).andExpect(jsonPath("$.pricingNote.heading").value("Project estimates"))
            .andExpect(jsonPath("$.pricingNote.message").value("Ask about volume discounts.")).andReturn();
        org.junit.jupiter.api.Assertions.assertEquals(mapper.readTree(original.getResponse().getContentAsString()).get("pricing"),
            mapper.readTree(changed.getResponse().getContentAsString()).get("pricing"));
        note.put("visible",false);
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(path).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(note.toString())).andExpect(status().isOk());
        mockMvc.perform(get(bundle)).andExpect(jsonPath("$.pricingNote").doesNotExist());
        mockMvc.perform(get(path)).andExpect(jsonPath("$.message").value("Ask about volume discounts."))
            .andExpect(jsonPath("$.visible").value(false));
        mockMvc.perform(get("/api/admin/settings/sections")).andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.sectionKey == 'package_note')]").isEmpty());
        note.put("message","   ");
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(path).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(note.toString())).andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles="VIEWER")
    void viewersCannotReadOrChangePrivatePricingNote() throws Exception {
        String path="/api/admin/settings/pricing-note";
        mockMvc.perform(get(path)).andExpect(status().isForbidden());
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(path).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content("{}")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles="EDITOR")
    @org.springframework.transaction.annotation.Transactional
    void faqChangesReachPublicPageOnlyWhenPublished() throws Exception {
        String path="/api/admin/content/faqs";
        var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        var draft = mapper.createObjectNode().put("question","When is the demo?").put("answer","Next week.")
            .put("category","Demo").put("status","DRAFT").put("sortOrder",5);
        var saved = mockMvc.perform(post(path).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(draft.toString()))
            .andExpect(status().isOk()).andReturn();
        long id = mapper.readTree(saved.getResponse().getContentAsString()).get("id").asLong();
        String selected = "$.faqs[?(@.id == "+id+")]";
        mockMvc.perform(get("/api/public/site-bundle")).andExpect(jsonPath(selected).isEmpty());
        mockMvc.perform(get(path).param("q","nExt WEEK")).andExpect(jsonPath("$.totalItems").value(1))
            .andExpect(jsonPath("$.items[0].id").value(id));
        draft.put("id",id).put("question","Where is the demo?").put("answer","In Dodoma.\nPlease book ahead.").put("status","PUBLISHED");
        mockMvc.perform(post(path).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(draft.toString()))
            .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(id));
        mockMvc.perform(get("/api/public/site-bundle"))
            .andExpect(jsonPath(selected+".question").value(org.hamcrest.Matchers.contains("Where is the demo?")))
            .andExpect(jsonPath(selected+".answer").value(org.hamcrest.Matchers.contains("In Dodoma.\nPlease book ahead.")));
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete(path+"/"+id).with(csrf()))
            .andExpect(status().isOk());
        mockMvc.perform(get(path)).andExpect(jsonPath("$.items[?(@.id == "+id+")]").isEmpty());
        mockMvc.perform(get("/api/public/site-bundle")).andExpect(jsonPath(selected).isEmpty());
        mockMvc.perform(post(path).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(draft.toString()))
            .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles="SUPER_ADMIN")
    void faqRequiresBothFields() throws Exception {
        for(String invalid : java.util.List.of("{\"answer\":\"Yes\"}", "{\"question\":\"Hello?\",\"answer\":\"  \"}")) {
            mockMvc.perform(post("/api/admin/content/faqs").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(invalid)).andExpect(status().isBadRequest());
        }
    }

    @Test
    @WithMockUser(roles="VIEWER")
    void faqManagementRequiresPublishingRights() throws Exception {
        String path="/api/admin/content/faqs";
        mockMvc.perform(get(path)).andExpect(status().isForbidden());
        mockMvc.perform(post(path).with(csrf()).contentType(MediaType.APPLICATION_JSON)
            .content("{\"question\":\"Hello?\",\"answer\":\"Yes\"}")).andExpect(status().isForbidden());
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete(path+"/1").with(csrf()))
            .andExpect(status().isForbidden());
    }

    @Test
    void previewIsPrivate() throws Exception {
        mockMvc.perform(get("/api/admin/preview/drafts")).andExpect(status().isUnauthorized());
    }

    @Test
    @org.springframework.transaction.annotation.Transactional
    @WithMockUser(roles="EDITOR")
    void draftsStayPrivateAndBothStatusesCanBeRemoved() throws Exception {
        var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        var saved = mockMvc.perform(post("/api/admin/content/blog").with(csrf()).contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"status":"DRAFT","title":"Draft for preview only","contentHtml":"Private draft"}
                """)).andExpect(status().isOk()).andReturn();
        long draft = mapper.readTree(saved.getResponse().getContentAsString()).get("id").asLong();
        String preview = "/api/admin/preview/drafts";
        mockMvc.perform(get(preview)).andExpect(status().isOk()).andExpect(jsonPath("$[0].status").value("DRAFT"))
            .andExpect(jsonPath("$[0].id").value(draft))
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header().string("Cache-Control",org.hamcrest.Matchers.containsString("no-store")));
        mockMvc.perform(get("/api/public/site-bundle")).andExpect(jsonPath("$.blogPosts[?(@.id == "+draft+")]").isEmpty());
        mockMvc.perform(get("/api/public/posts/draft-for-preview-only")).andExpect(status().isNotFound());
        long published = db.queryForObject("select min(id) from blog_posts where status='PUBLISHED'",Long.class);
        for(long id : new long[]{draft,published}) {
            mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete("/api/admin/content/blog/"+id)
                .with(csrf())).andExpect(status().isOk());
        }
        mockMvc.perform(get(preview)).andExpect(jsonPath("$[?(@.id == "+draft+")]").isEmpty());
        mockMvc.perform(get("/api/public/site-bundle")).andExpect(jsonPath("$.blogPosts[?(@.id == "+published+")]").isEmpty());
    }

    @Test
    @WithMockUser(roles = "VIEWER")
    void viewerCannotScheduleLaunch() throws Exception {
        mockMvc.perform(get("/api/admin/preview/drafts")).andExpect(status().isForbidden());
        mockMvc.perform(post("/api/admin/newsletters").with(csrf()).contentType(MediaType.APPLICATION_JSON)
            .content("{}")).andExpect(status().isForbidden());
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put("/api/admin/launch")
            .with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{}")).andExpect(status().isForbidden());
    }

    @MockitoBean
    private WebsitePreview previews;

    @Test
    @WithMockUser(roles = "EDITOR")
    @org.springframework.transaction.annotation.Transactional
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
    void commentsPublishImmediatelyButOnlyTheirAuthorCanEdit() throws Exception {
        var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        String slug = mapper.readTree(mockMvc.perform(get("/api/public/posts")).andReturn()
            .getResponse().getContentAsString()).at("/items/0/slug").asText();
        String url = "/api/public/posts/" + slug;
        var result = mockMvc.perform(post(url + "/comments").contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"authorName":"Reader","authorEmail":"a@example.org","commentText":"Original text"}
                """)).andExpect(status().isCreated()).andReturn();
        var cookie = result.getResponse().getCookie("commenter");
        org.junit.jupiter.api.Assertions.assertTrue(cookie.isHttpOnly());
        var own = mockMvc.perform(get(url).cookie(cookie)).andExpect(jsonPath("$.comments[0].mine").value(true))
            .andExpect(jsonPath("$.comments[0].authorEmail").doesNotExist())
            .andExpect(jsonPath("$.comments[0].ownerHash").doesNotExist()).andReturn();
        String id = mapper.readTree(own.getResponse().getContentAsString()).at("/comments/0/id").asText();
        String item = url + "/comments/" + id;
        var stranger = new jakarta.servlet.http.Cookie("commenter", java.util.UUID.randomUUID().toString());
        String edit = "{\"commentText\":\"Updated text\"}";
        mockMvc.perform(get(url).cookie(stranger)).andExpect(jsonPath("$.comments[?(@.authorName == 'Reader')]").isNotEmpty());
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(item)
            .cookie(stranger).contentType(MediaType.APPLICATION_JSON).content(edit)).andExpect(status().isNotFound());
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete(item))
            .andExpect(status().isNotFound());
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(item)
            .cookie(cookie).contentType(MediaType.APPLICATION_JSON).content(edit)).andExpect(status().isOk());
        mockMvc.perform(get(url).cookie(cookie)).andExpect(jsonPath("$.comments[0].commentText").value("Updated text"))
            .andExpect(jsonPath("$.comments[0].approved").value(true));
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete(item)
            .cookie(cookie)).andExpect(status().isOk());
        mockMvc.perform(get(url).cookie(cookie)).andExpect(jsonPath("$.comments[?(@.mine == true)]").isEmpty());
    }

    @Test
    @WithMockUser(roles="SUPER_ADMIN")
    void showsCategorizedIssuesWithoutPrivateInput() throws Exception {
        mockMvc.perform(post("/api/public/issues").contentType(MediaType.APPLICATION_JSON)
            .content("{\"area\":\"BLOG\",\"problem\":\"RENDER\",\"email\":\"private@example.org\"}"))
            .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/admin/issues")).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].problem").value("RENDER"))
            .andExpect(jsonPath("$[0].email").doesNotExist());
    }

    @Test
    @WithMockUser(roles="EDITOR")
    void editorsCannotReadIssues() throws Exception {
        mockMvc.perform(get("/api/admin/issues")).andExpect(status().isForbidden());
    }

    @Test
    void botsReceivePublicInformationBeforeScriptsRun() throws Exception {
        mockMvc.perform(get("/robots.txt")).andExpect(status().isOk())
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.content()
                .string(org.hamcrest.Matchers.containsString("/sitemap.xml")));
        mockMvc.perform(get("/sitemap.xml")).andExpect(status().isOk())
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.content()
                .string(org.hamcrest.Matchers.containsString("/portfolio/esp32-smart-sensor-node")));
        mockMvc.perform(get("/portfolio/esp32-smart-sensor-node")).andExpect(status().isOk())
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.content()
                .string(org.hamcrest.Matchers.containsString("ESP32 Smart Sensor")))
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.content()
                .string(org.hamcrest.Matchers.containsString("application/ld+json")));
        mockMvc.perform(get("/portfolio/no-such-project")).andExpect(status().isNotFound());
        mockMvc.perform(get("/workspace/login")).andExpect(status().isOk())
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header()
                .string("X-Robots-Tag","noindex, nofollow"));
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
    @org.junit.jupiter.api.Test
    @WithMockUser(roles="SUPER_ADMIN")
    void combinedLogsFilterBeforePagination() throws Exception {
        db.update("insert into site_issues(area,problem) values('Log filter check','IMAGE')");
        mockMvc.perform(get("/api/admin/logs?search=filter&source=System&level=Error"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.content[0].area").value("Log filter check"))
            .andExpect(jsonPath("$.content[0].tie").doesNotExist());
        mockMvc.perform(get("/api/admin/logs?search=filter&source=Audit"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.content").isEmpty());
    }

    @org.junit.jupiter.api.Test
    @WithMockUser(roles="EDITOR")
    void logsArePrivate() throws Exception {
        mockMvc.perform(get("/api/admin/logs")).andExpect(status().isForbidden());
    }
    @Autowired private tz.co.cotronics.issues.LogsController logs;

    @org.junit.jupiter.api.Test
    @org.springframework.transaction.annotation.Transactional
    @WithMockUser(roles="SUPER_ADMIN")
    void retentionAndClearAllCoverBothSources() throws Exception {
        for (int days : new int[]{29,31}) {
            db.update("insert into audit_logs(actor_email,action,entity_type,created_at) values('retention@test.invalid','SAVE','Test',now()-? * interval '1 day')",days);
            db.update("insert into site_issues(area,problem,last_seen) values('Retention',?,now()-? * interval '1 day')","Age"+days,days);
        }
        logs.expireLogs();
        org.junit.jupiter.api.Assertions.assertEquals(1,db.queryForObject("select count(*) from audit_logs where actor_email='retention@test.invalid'",Integer.class));
        org.junit.jupiter.api.Assertions.assertEquals("Age29",db.queryForObject("select problem from site_issues where area='Retention'",String.class));
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete("/api/admin/logs").with(csrf()))
            .andExpect(status().isOk()).andExpect(jsonPath("$.deleted").isNumber());
        org.junit.jupiter.api.Assertions.assertEquals(0,db.queryForObject("select (select count(*) from audit_logs)+(select count(*) from site_issues)",Integer.class));
    }

    @org.junit.jupiter.api.Test
    @WithMockUser(roles="EDITOR")
    void editorsCannotClearLogs() throws Exception {
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete("/api/admin/logs").with(csrf()))
            .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles="SUPER_ADMIN")
    @org.springframework.transaction.annotation.Transactional
    void whatsappNumbersAcrossEditors() throws Exception {
        var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        String url = "https://wa.me/255712345678";
        String settings = "/api/admin/settings/";
        var contact = mapper.readTree(mockMvc.perform(get(settings+"contact")).andReturn().getResponse().getContentAsString());
        for (String phone : java.util.List.of("0712 345 678", "+255712345678", url)) {
            boolean invalid = phone.equals(url);
            var social = mockMvc.perform(post(settings+"social").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(java.util.Map.of("platform","whatsapp","url",phone))));
            var team = mockMvc.perform(post("/api/admin/content/team").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(java.util.Map.of("name","Test","role","Engineer","socialJson",
                    mapper.writeValueAsString(java.util.Map.of("whatsapp",phone))))));
            ((com.fasterxml.jackson.databind.node.ObjectNode)contact).put("whatsappNumber",phone).put("mapEmbedUrl","");
            var info = mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(settings+"contact")
                .with(csrf()).contentType(MediaType.APPLICATION_JSON).content(contact.toString()));
            if (invalid) {
                for (var result : java.util.List.of(social,team,info)) result.andExpect(status().isBadRequest());
            } else {
                social.andExpect(status().isOk()).andExpect(jsonPath("$.url").value(url));
                team.andExpect(status().isOk()).andExpect(jsonPath("$.socialJson").value(org.hamcrest.Matchers.containsString(url)));
                info.andExpect(status().isOk()).andExpect(jsonPath("$.whatsappUrl").value(url));
            }
        }
    }

    @Test
    void portfolioWebsites() throws Exception {
        mockMvc.perform(get("/api/public/portfolio/occassia-event-platform"))
            .andExpect(jsonPath("$.liveUrl").value("https://occassia.vercel.app/"))
            .andExpect(jsonPath("$.previewImageUrl").value("/occassia-preview.jpg"));
        mockMvc.perform(get("/api/public/portfolio/cpay-payment-platform"))
            .andExpect(jsonPath("$.liveUrl").value("https://tappay-self.vercel.app/login"))
            .andExpect(jsonPath("$.previewImageUrl").value("/cpay-preview.jpg"));
    }

    @Test
    @WithMockUser(roles="EDITOR")
    void portraitsAreSelectableByIdButExcludedFromGalleryAndSearch() throws Exception {
        var id = db.queryForObject("select photo_id from testimonials where author_name='Nancy Kyuki' and is_approved", Long.class);
        mockMvc.perform(get("/api/admin/media/"+id)).andExpect(status().isOk())
            .andExpect(jsonPath("$.portrait").value(true));
        mockMvc.perform(get("/api/admin/media").param("q","nancy-kyuki"))
            .andExpect(jsonPath("$.items.length()").value(0));
        mockMvc.perform(get("/api/admin/media").param("size","100"))
            .andExpect(jsonPath("$.items[?(@.portrait == true)]").isEmpty());
        mockMvc.perform(get("/api/public/site-bundle"))
            .andExpect(jsonPath("$.contact.phone").value("0746946232"))
            .andExpect(jsonPath("$.testimonials[?(@.authorName == 'Nancy Kyuki' && @.rating == 5)]").isNotEmpty())
            .andExpect(jsonPath("$.testimonials[?(@.authorName == 'Enjoy Mugisha' && @.rating == 5)]").isNotEmpty());
    }

    @Test
    void homeFeaturesCpayAndDomGadgetsWithSimsLastInPortfolio() throws Exception {
        mockMvc.perform(get("/api/public/portfolio/dom-gadgets"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.liveUrl").value("https://domgadgets.co.tz/"))
            .andExpect(jsonPath("$.previewImageUrl").value("/dom-gadgets-preview.jpg"));
        var response = mockMvc.perform(get("/api/public/site-bundle")).andReturn().getResponse();
        var bundle = new com.fasterxml.jackson.databind.ObjectMapper().readTree(response.getContentAsByteArray());
        var projects = bundle.get("portfolio");
        org.junit.jupiter.api.Assertions.assertEquals("dom-gadgets", projects.get(2).get("slug").asText());
        org.junit.jupiter.api.Assertions.assertTrue(projects.size() > 6);
        org.junit.jupiter.api.Assertions.assertEquals("cpay-payment-platform", projects.get(1).get("slug").asText());
        org.junit.jupiter.api.Assertions.assertEquals("sims-inventory-monitoring", projects.get(projects.size()-1).get("slug").asText());
        org.junit.jupiter.api.Assertions.assertTrue(bundle.get("testimonials").toString().contains("website"));
        org.junit.jupiter.api.Assertions.assertTrue(bundle.get("testimonials").toString().contains("electronics"));
    }

    @Test
    void partnerLogosReplaceSampleCustomers() throws Exception {
        mockMvc.perform(get("/api/public/site-bundle"))
            .andExpect(jsonPath("$.partners.length()").value(3))
            .andExpect(jsonPath("$.partners[0].name").value("CPAY"))
            .andExpect(jsonPath("$.partners[1].name").value("Dom Gadgets"))
            .andExpect(jsonPath("$.partners[2].name").value("FikaGo"))
            .andExpect(jsonPath("$.partners[0].websiteUrl").value("https://tappay-self.vercel.app/login"))
            .andExpect(jsonPath("$.partners[1].websiteUrl").value("https://domgadgets.co.tz/"))
            .andExpect(jsonPath("$.partners[2].websiteUrl").value("https://fikago.co.tz/"))
            .andExpect(jsonPath("$.partners[2].logoUrl").value("/api/public/media/seed/partners/fikago-logo.png"));
    }

    @Test
    @WithMockUser(roles = "EDITOR")
    @org.springframework.transaction.annotation.Transactional
    void partnersRequireAWorkingLinkFormatOnCreateAndEdit() throws Exception {
        var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        String endpoint = "/api/admin/content/partners";
        var logoId = db.queryForObject("select logo_id from partners where name='FikaGo'", Long.class);
        var partner = mapper.createObjectNode().put("name","Partner example").put("logoId",logoId);
        for (String invalid : java.util.List.of("", "#", "javascript:void(0)", "example.org")) {
            partner.put("websiteUrl",invalid);
            mockMvc.perform(post(endpoint).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(partner.toString()))
                .andExpect(status().isBadRequest());
        }
        partner.put("websiteUrl","https://example.org/");
        var result = mockMvc.perform(post(endpoint).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(partner.toString()))
            .andExpect(status().isOk()).andReturn();
        partner.put("id", mapper.readTree(result.getResponse().getContentAsByteArray()).get("id").asLong());
        partner.remove("websiteUrl");
        mockMvc.perform(post(endpoint).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(partner.toString()))
            .andExpect(status().isBadRequest());
    }

    @Test
    @org.springframework.transaction.annotation.Transactional
    void deletionReasonIsPrivate() throws Exception {
        String url = "/api/public/posts/meet-cbotics";
        var result = mockMvc.perform(post(url + "/comments").contentType(MediaType.APPLICATION_JSON)
            .content("""
                {"authorName":"Visitor","authorEmail":"visitor@example.org","commentText":"Example"}
                """)).andExpect(status().isCreated()).andReturn();
        var cookie = result.getResponse().getCookie("commenter");
        var id = db.queryForObject("select max(id) from blog_comments",Long.class);
        String path = "/api/admin/content/comments/"+id;
        var editor = org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user("editor").roles("EDITOR");
        for (String reason : java.util.List.of(" ", "Off topic")) {
            mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete(path)
                .with(editor).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"reason":"%s","revision":0}
                    """.formatted(reason))).andExpect(reason.isBlank()?status().isBadRequest():status().isOk());
        }
        mockMvc.perform(get(url)).andExpect(jsonPath("$.comments[0].commentText").value("Deleted"))
            .andExpect(jsonPath("$.comments[0].deletionReason").doesNotExist());
        mockMvc.perform(get(url).cookie(cookie)).andExpect(jsonPath("$.comments[0].commentText").value("Deleted (Off topic)"))
            .andExpect(jsonPath("$.comments[0].mine").value(false));
    }
}
