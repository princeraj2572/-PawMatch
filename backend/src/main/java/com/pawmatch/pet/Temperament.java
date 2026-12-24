package com.pawmatch.pet;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@Embeddable
public record Temperament(@Min(1) @Max(5) int energy, @Min(1) @Max(5) int playfulness,
		@Min(1) @Max(5) int sociability, @Min(1) @Max(5) int assertiveness) {
}
