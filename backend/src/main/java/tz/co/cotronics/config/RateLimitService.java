package tz.co.cotronics.config;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RateLimitService {

    private static final class Bucket {
        int count;
        long windowStartEpochSec;
    }

    private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();

    public synchronized boolean allow(String key, int maxRequests, long windowSeconds) {
        long now = Instant.now().getEpochSecond();
        Bucket b = buckets.computeIfAbsent(key, k -> {
            Bucket nb = new Bucket();
            nb.windowStartEpochSec = now;
            nb.count = 0;
            return nb;
        });
        if (now - b.windowStartEpochSec >= windowSeconds) {
            b.windowStartEpochSec = now;
            b.count = 1;
            return true;
        }
        if (b.count >= maxRequests) {
            return false;
        }
        b.count++;
        return true;
    }
}
