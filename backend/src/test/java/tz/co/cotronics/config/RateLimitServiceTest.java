package tz.co.cotronics.config;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class RateLimitServiceTest {

    @Test
    void blocksRequestsOverLimitWithinWindow() {
        RateLimitService service = new RateLimitService();
        assertThat(service.allow("test-ip", 2, 60)).isTrue();
        assertThat(service.allow("test-ip", 2, 60)).isTrue();
        assertThat(service.allow("test-ip", 2, 60)).isFalse();
    }
}
