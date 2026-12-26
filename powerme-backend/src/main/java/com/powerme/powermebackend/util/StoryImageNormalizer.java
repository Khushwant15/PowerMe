package com.powerme.powermebackend.util;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageInputStream;
import javax.imageio.stream.ImageOutputStream;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Iterator;

public final class StoryImageNormalizer {

    public static final int WIDTH = 1080;
    public static final int HEIGHT = 1920;
    private static final long MAX_SOURCE_PIXELS = 25_000_000L;

    private StoryImageNormalizer() {
    }

    public static byte[] centerCropToJpeg(byte[] imageData) {
        if (imageData == null || imageData.length == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a valid Vibe image.");
        }

        try (ImageInputStream input = ImageIO.createImageInputStream(new ByteArrayInputStream(imageData))) {
            if (input == null) {
                throw unsupportedImage();
            }
            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) {
                throw unsupportedImage();
            }

            ImageReader reader = readers.next();
            try {
                reader.setInput(input, true, true);
                int sourceWidth = reader.getWidth(0);
                int sourceHeight = reader.getHeight(0);
                if (sourceWidth < 1 || sourceHeight < 1 || (long) sourceWidth * sourceHeight > MAX_SOURCE_PIXELS) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This image is too large to use as a Vibe.");
                }

                BufferedImage source = reader.read(0);
                if (source == null) {
                    throw unsupportedImage();
                }

                BufferedImage cropped = new BufferedImage(WIDTH, HEIGHT, BufferedImage.TYPE_INT_RGB);
                Graphics2D graphics = cropped.createGraphics();
                try {
                    graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
                    graphics.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
                    graphics.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);

                    double scale = Math.max((double) WIDTH / sourceWidth, (double) HEIGHT / sourceHeight);
                    int scaledWidth = (int) Math.ceil(sourceWidth * scale);
                    int scaledHeight = (int) Math.ceil(sourceHeight * scale);
                    int x = (WIDTH - scaledWidth) / 2;
                    int y = (HEIGHT - scaledHeight) / 2;
                    graphics.drawImage(source, x, y, scaledWidth, scaledHeight, null);
                } finally {
                    graphics.dispose();
                    source.flush();
                }

                ByteArrayOutputStream encoded = new ByteArrayOutputStream();
                Iterator<ImageWriter> writers = ImageIO.getImageWritersByFormatName("jpeg");
                if (!writers.hasNext()) {
                    cropped.flush();
                    throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Image encoding is unavailable.");
                }

                ImageWriter writer = writers.next();
                try (ImageOutputStream output = ImageIO.createImageOutputStream(encoded)) {
                    if (output == null) {
                        throw new IOException("Could not open image output stream.");
                    }
                    writer.setOutput(output);
                    ImageWriteParam parameters = writer.getDefaultWriteParam();
                    if (parameters.canWriteCompressed()) {
                        parameters.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                        parameters.setCompressionQuality(0.9f);
                    }
                    writer.write(null, new IIOImage(cropped, null, null), parameters);
                    output.flush();
                } finally {
                    writer.dispose();
                    cropped.flush();
                }
                return encoded.toByteArray();
            } finally {
                reader.dispose();
            }
        } catch (ResponseStatusException exception) {
            throw exception;
        } catch (IOException | RuntimeException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Could not process this image. Choose a JPEG, PNG, WebP, or GIF image.",
                    exception
            );
        }
    }

    private static ResponseStatusException unsupportedImage() {
        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Could not process this image. Choose a JPEG, PNG, WebP, or GIF image."
        );
    }
}
