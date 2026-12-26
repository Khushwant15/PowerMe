package com.powerme.powermebackend.util;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;

class VideoRangeResponseTest {

    private static final byte[] VIDEO = "0123456789".getBytes(StandardCharsets.UTF_8);
    private static final MediaType VIDEO_MP4 = MediaType.valueOf("video/mp4");

    @Test
    void returnsFullVideoAndAdvertisesByteRangesWhenRangeIsMissing() {
        var response = VideoRangeResponse.respond(VIDEO, VIDEO_MP4, null);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("bytes", response.getHeaders().getFirst("Accept-Ranges"));
        assertEquals(10, response.getHeaders().getContentLength());
        assertArrayEquals(VIDEO, response.getBody());
    }

    @Test
    void returnsRequestedByteRange() {
        var response = VideoRangeResponse.respond(VIDEO, VIDEO_MP4, "bytes=2-5");

        assertEquals(HttpStatus.PARTIAL_CONTENT, response.getStatusCode());
        assertEquals("bytes 2-5/10", response.getHeaders().getFirst("Content-Range"));
        assertEquals(4, response.getHeaders().getContentLength());
        assertArrayEquals("2345".getBytes(StandardCharsets.UTF_8), response.getBody());
    }

    @Test
    void supportsOpenEndedAndSuffixRanges() {
        var openEnded = VideoRangeResponse.respond(VIDEO, VIDEO_MP4, "bytes=7-");
        var suffix = VideoRangeResponse.respond(VIDEO, VIDEO_MP4, "bytes=-3");

        assertEquals("bytes 7-9/10", openEnded.getHeaders().getFirst("Content-Range"));
        assertArrayEquals("789".getBytes(StandardCharsets.UTF_8), openEnded.getBody());
        assertEquals("bytes 7-9/10", suffix.getHeaders().getFirst("Content-Range"));
        assertArrayEquals("789".getBytes(StandardCharsets.UTF_8), suffix.getBody());
    }

    @Test
    void returnsRangeNotSatisfiableWhenStartIsPastEndOfVideo() {
        var response = VideoRangeResponse.respond(VIDEO, VIDEO_MP4, "bytes=10-");

        assertEquals(HttpStatus.REQUESTED_RANGE_NOT_SATISFIABLE, response.getStatusCode());
        assertEquals("bytes */10", response.getHeaders().getFirst("Content-Range"));
    }
}
