package tz.co.cotronics.dto;

import java.time.Instant;
import java.util.Map;

public record ApiError(
    int status,
    String error,
    String message,
    Map<String, String> fieldErrors,
    Instant timestamp
) {}
