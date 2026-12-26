package com.powerme.powermebackend.util;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import java.util.Arrays;

public final class VideoRangeResponse {

    private VideoRangeResponse() {
    }

    public static ResponseEntity<byte[]> respond(byte[] videoData, MediaType mediaType, String rangeHeader) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(mediaType);
        headers.set("Accept-Ranges", "bytes");

        if (rangeHeader == null || rangeHeader.isBlank()) {
            headers.setContentLength(videoData.length);
            return new ResponseEntity<>(videoData, headers, HttpStatus.OK);
        }

        String value = rangeHeader.trim();
        if (!value.regionMatches(true, 0, "bytes=", 0, 6)) {
            headers.setContentLength(videoData.length);
            return new ResponseEntity<>(videoData, headers, HttpStatus.OK);
        }

        String range = value.substring(6).trim();
        // RFC 9110 permits servers to ignore a multi-range request and send the full representation.
        if (range.contains(",")) {
            headers.setContentLength(videoData.length);
            return new ResponseEntity<>(videoData, headers, HttpStatus.OK);
        }

        int separator = range.indexOf('-');
        if (separator < 0 || separator != range.lastIndexOf('-')) {
            return rangeNotSatisfiable(headers, videoData.length);
        }

        String first = range.substring(0, separator).trim();
        String last = range.substring(separator + 1).trim();
        if (first.isEmpty() && last.isEmpty()) {
            return rangeNotSatisfiable(headers, videoData.length);
        }

        long start;
        long end;
        try {
            if (first.isEmpty()) {
                long suffixLength = Long.parseLong(last);
                if (suffixLength <= 0 || videoData.length == 0) {
                    return rangeNotSatisfiable(headers, videoData.length);
                }
                start = Math.max(0, videoData.length - suffixLength);
                end = videoData.length - 1L;
            } else {
                start = Long.parseLong(first);
                if (start < 0 || start >= videoData.length) {
                    return rangeNotSatisfiable(headers, videoData.length);
                }
                end = last.isEmpty() ? videoData.length - 1L : Long.parseLong(last);
                if (end < start) {
                    return rangeNotSatisfiable(headers, videoData.length);
                }
                end = Math.min(end, videoData.length - 1L);
            }
        } catch (NumberFormatException exception) {
            return rangeNotSatisfiable(headers, videoData.length);
        }

        int rangeStart = (int) start;
        int rangeEndExclusive = (int) end + 1;
        byte[] partialData = Arrays.copyOfRange(videoData, rangeStart, rangeEndExclusive);
        headers.set("Content-Range", "bytes " + start + "-" + end + "/" + videoData.length);
        headers.setContentLength(partialData.length);
        return new ResponseEntity<>(partialData, headers, HttpStatus.PARTIAL_CONTENT);
    }

    private static ResponseEntity<byte[]> rangeNotSatisfiable(HttpHeaders headers, int totalLength) {
        headers.set("Content-Range", "bytes */" + totalLength);
        headers.setContentLength(0);
        return new ResponseEntity<>(null, headers, HttpStatus.REQUESTED_RANGE_NOT_SATISFIABLE);
    }
}
