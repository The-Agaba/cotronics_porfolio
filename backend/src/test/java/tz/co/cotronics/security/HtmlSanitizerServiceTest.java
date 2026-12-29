package tz.co.cotronics.security;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class HtmlSanitizerServiceTest {

    private final HtmlSanitizerService sanitizer = new HtmlSanitizerService();

    @Test
    void stripsScriptTagsAndPreservesSafeMarkup() {
        String dirty = "<p>Hello <strong>CO-TRONICS</strong></p><script>alert('xss')</script><a href=\"javascript:alert(1)\">bad</a>";
        String clean = sanitizer.sanitize(dirty);
        assertThat(clean).contains("<p>Hello <strong>CO-TRONICS</strong></p>");
        assertThat(clean).doesNotContain("<script>");
        assertThat(clean).doesNotContain("javascript:");
    }
}
