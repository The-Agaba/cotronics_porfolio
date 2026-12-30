package tz.co.cotronics.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import tz.co.cotronics.entity.PageSection;

public record PricingNote(@NotBlank @Size(max = 80) String heading,
                          @NotBlank @Size(max = 400) String message,
                          @NotNull Boolean visible) {
    public static PricingNote from(PageSection section) {
        return new PricingNote(section.getTitle(), section.getDescription(), section.isVisible());
    }
}
