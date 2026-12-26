package com.powerme.powermebackend.util;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ImageUploadValidatorTest {

    @Test
    void acceptsJpegPngAndWebpWhenDeclaredTypeMatchesTheirSignatures() {
        assertEquals("image/jpeg", ImageUploadValidator.validateAndGetMediaType(
                new byte[]{(byte) 0xff, (byte) 0xd8, (byte) 0xff, 0}, "image/jpeg"));
        assertEquals("image/png", ImageUploadValidator.validateAndGetMediaType(
                new byte[]{(byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a}, "image/png"));
        assertEquals("image/webp", ImageUploadValidator.validateAndGetMediaType(
                webpHeader("VP8X"), "image/webp"));
    }

    @Test
    void rejectsSvgEvenWhenItClaimsToBePng() {
        byte[] svg = "<svg xmlns=\"http://www.w3.org/2000/svg\"><script>alert(1)</script></svg>"
                .getBytes(java.nio.charset.StandardCharsets.UTF_8);

        assertThrows(ResponseStatusException.class,
                () -> ImageUploadValidator.validateAndGetMediaType(svg, "image/png"));
        assertThrows(ResponseStatusException.class,
                () -> ImageUploadValidator.validateAndGetMediaType(svg, "image/svg+xml"));
    }

    @Test
    void rejectsDeclaredTypeThatDoesNotMatchTheFileSignature() {
        byte[] png = {(byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a};

        assertThrows(ResponseStatusException.class,
                () -> ImageUploadValidator.validateAndGetMediaType(png, "image/jpeg"));
    }

    private byte[] webpHeader(String chunkType) {
        byte[] header = new byte[16];
        putAscii(header, 0, "RIFF");
        putAscii(header, 8, "WEBP");
        putAscii(header, 12, chunkType);
        return header;
    }

    private void putAscii(byte[] target, int offset, String value) {
        byte[] bytes = value.getBytes(java.nio.charset.StandardCharsets.US_ASCII);
        System.arraycopy(bytes, 0, target, offset, bytes.length);
    }
}
