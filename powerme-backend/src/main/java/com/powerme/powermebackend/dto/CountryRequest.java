package com.powerme.powermebackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record CountryRequest(
        @NotBlank @Pattern(regexp = "[A-Za-z]{2}") String countryIso
) {}
