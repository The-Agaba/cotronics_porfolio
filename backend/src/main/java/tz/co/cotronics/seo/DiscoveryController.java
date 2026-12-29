package tz.co.cotronics.seo;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import tz.co.cotronics.controller.PublicController;

@RestController
public class DiscoveryController {
    private final PublicController content;
    public DiscoveryController(PublicController content) { this.content = content; }

    @GetMapping(value="/sitemap.xml", produces=MediaType.APPLICATION_XML_VALUE)
    public String sitemap() { return content.sitemap(); }

    @GetMapping(value="/robots.txt", produces=MediaType.TEXT_PLAIN_VALUE)
    public String robots() { return content.robots(); }
}
