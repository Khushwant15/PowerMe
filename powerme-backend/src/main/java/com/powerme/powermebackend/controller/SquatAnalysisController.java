package com.powerme.powermebackend.controller;

import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/analysis")
public class SquatAnalysisController {

    private static final long MAX_VIDEO_BYTES = 50L * 1024 * 1024;

    private final RestClient squatCoachClient;
    private final ObjectMapper objectMapper;

    public SquatAnalysisController(
            RestClient.Builder restClientBuilder,
            ObjectMapper objectMapper,
            @Value("${squat.coach.service-url:http://localhost:8001}") String serviceUrl) {
        this.squatCoachClient = restClientBuilder.baseUrl(serviceUrl).build();
        this.objectMapper = objectMapper;
    }

    @PostMapping(value = "/squat", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> analyzeSquat(
            @RequestParam("video") MultipartFile video,
            @RequestParam(defaultValue = "side") String cameraView) throws IOException {
        if (video.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("detail", "Choose a squat video to analyze."));
        }
        if (video.getSize() > MAX_VIDEO_BYTES) {
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                    .body(Map.of("detail", "Squat videos must be 50 MB or smaller."));
        }

        String contentType = video.getContentType() == null ? "" : video.getContentType().toLowerCase();
        String filename = video.getOriginalFilename() == null ? "squat-video.mp4" : video.getOriginalFilename();
        String lowerFilename = filename.toLowerCase();
        boolean supportedVideo = contentType.startsWith("video/")
                || lowerFilename.endsWith(".mp4")
                || lowerFilename.endsWith(".mov")
                || lowerFilename.endsWith(".webm");
        if (!supportedVideo) {
            return ResponseEntity.badRequest().body(Map.of("detail", "Upload an MP4, MOV, or WebM video."));
        }

        String normalizedView = cameraView == null ? "side" : cameraView.trim().toLowerCase();
        if (!normalizedView.equals("side") && !normalizedView.equals("front") && !normalizedView.equals("auto")) {
            return ResponseEntity.badRequest().body(Map.of("detail", "Camera view must be side, front, or auto."));
        }

        MultipartBodyBuilder multipart = new MultipartBodyBuilder();
        multipart.part("video", new ByteArrayResource(video.getBytes()) {
            @Override
            public String getFilename() {
                return filename;
            }
        }).contentType(MediaType.parseMediaType(contentType.isBlank() ? "application/octet-stream" : contentType));
        multipart.part("camera_view", normalizedView);

        try {
            return squatCoachClient.post()
                    .uri("/api/analyze/squat")
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(multipart.build())
                    .exchange((request, response) -> {
                        Map<String, Object> responseBody = objectMapper.readValue(
                                response.getBody(), new TypeReference<>() {});
                        return ResponseEntity.status(response.getStatusCode()).body(responseBody);
                    });
        } catch (RestClientResponseException exception) {
            try {
                Map<String, Object> errorBody = objectMapper.readValue(
                        exception.getResponseBodyAsByteArray(), new TypeReference<>() {});
                return ResponseEntity.status(exception.getStatusCode()).body(errorBody);
            } catch (JacksonException ignored) {
                return ResponseEntity.status(exception.getStatusCode())
                        .body(Map.of("detail", "Squat analysis could not read this video."));
            }
        } catch (RestClientException exception) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("detail", "Squat analysis service is not running. Start the Python service on port 8001."));
        }
    }
}
