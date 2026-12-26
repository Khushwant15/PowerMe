package com.powerme.powermebackend.util;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

public final class ImageUploadValidator {

    private static final byte[] PNG_SIGNATURE = {
            (byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a
    };

    private ImageUploadValidator() {
    }

    public static String validateAndGetMediaType(byte[] content, String declaredContentType) {
        String detectedContentType = detectContentType(content);
        String normalizedDeclaredType = declaredContentType == null
                ? ""
                : declaredContentType.split(";", 2)[0].trim().toLowerCase(Locale.ROOT);

        if (detectedContentType == null || !detectedContentType.equals(normalizedDeclaredType)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Choose a valid JPEG, PNG, or WebP image."
            );
        }
        return detectedContentType;
    }

    private static String detectContentType(byte[] content) {
        if (content == null || content.length < 3) {
            return null;
        }

        if ((content[0] & 0xff) == 0xff && (content[1] & 0xff) == 0xd8 && (content[2] & 0xff) == 0xff) {
            return "image/jpeg";
        }

        if (content.length >= PNG_SIGNATURE.length && startsWith(content, PNG_SIGNATURE)) {
            return "image/png";
        }

        if (content.length >= 16
                && asciiEquals(content, 0, "RIFF")
                && asciiEquals(content, 8, "WEBP")
                && (asciiEquals(content, 12, "VP8 ")
                || asciiEquals(content, 12, "VP8L")
                || asciiEquals(content, 12, "VP8X"))) {
            return "image/webp";
        }

        return null;
    }

    private static boolean startsWith(byte[] content, byte[] signature) {
        for (int index = 0; index < signature.length; index++) {
            if (content[index] != signature[index]) {
                return false;
            }
        }
        return true;
    }

    private static boolean asciiEquals(byte[] content, int offset, String expected) {
        byte[] bytes = expected.getBytes(StandardCharsets.US_ASCII);
        if (offset < 0 || content.length - offset < bytes.length) {
            return false;
        }
        for (int index = 0; index < bytes.length; index++) {
            if (content[offset + index] != bytes[index]) {
                return false;
            }
        }
        return true;
    }
}
