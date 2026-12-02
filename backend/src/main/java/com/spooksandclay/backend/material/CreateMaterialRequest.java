package com.spooksandclay.backend.material;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateMaterialRequest(
        @NotBlank(message = "Write a material first")
        @Size(max = 100, message = "Keep it under 100 characters")
        String name
) {}
