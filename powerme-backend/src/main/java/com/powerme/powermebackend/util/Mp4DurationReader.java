package com.powerme.powermebackend.util;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;

/** Reads the media properties needed to validate uploaded MP4 files. */
public final class Mp4DurationReader {

    private static final String INVALID_MP4 = "The selected file is not a valid MP4 video.";

    private Mp4DurationReader() {
    }

    public static Metadata inspect(byte[] data) {
        if (data == null || data.length < 16) {
            throw new IllegalArgumentException(INVALID_MP4);
        }

        boolean hasFileType = false;
        Box movieBox = null;
        int offset = 0;
        while (offset < data.length) {
            Box box = readBox(data, offset, data.length);
            if ("ftyp".equals(box.type())) {
                hasFileType = true;
            } else if ("moov".equals(box.type())) {
                movieBox = box;
            }
            offset = box.end();
        }
        if (!hasFileType || movieBox == null) {
            throw new IllegalArgumentException("Upload a valid MP4 video with readable media metadata.");
        }

        double durationSeconds = Double.NaN;
        TrackMetadata video = null;
        TrackMetadata audio = null;
        offset = movieBox.payloadStart();
        while (offset < movieBox.end()) {
            Box box = readBox(data, offset, movieBox.end());
            if ("mvhd".equals(box.type())) {
                durationSeconds = parseMovieHeader(data, box.payloadStart(), box.end());
            } else if ("trak".equals(box.type())) {
                TrackMetadata track = parseTrack(data, box);
                if (track != null && "vide".equals(track.handler())) {
                    video = track;
                } else if (track != null && "soun".equals(track.handler())) {
                    audio = track;
                }
            }
            offset = box.end();
        }

        if (!Double.isFinite(durationSeconds) || durationSeconds <= 0) {
            throw new IllegalArgumentException("The selected MP4 video has no readable duration metadata.");
        }
        if (video == null) {
            throw new IllegalArgumentException("The MP4 must contain an H.264 (AVC) video track.");
        }
        if (audio == null) {
            throw new IllegalArgumentException("The MP4 must contain an AAC audio track sampled at 44.1 kHz.");
        }

        return new Metadata(
                durationSeconds,
                video.codec(),
                video.width(),
                video.height(),
                video.frameRate(),
                audio.codec(),
                audio.sampleRate()
        );
    }

    private static TrackMetadata parseTrack(byte[] data, Box trackBox) {
        String handler = null;
        long mediaTimescale = 0;
        SampleDescription sampleDescription = null;
        SampleTiming sampleTiming = null;

        int offset = trackBox.payloadStart();
        while (offset < trackBox.end()) {
            Box box = readBox(data, offset, trackBox.end());
            if ("mdia".equals(box.type())) {
                int mediaOffset = box.payloadStart();
                while (mediaOffset < box.end()) {
                    Box mediaBox = readBox(data, mediaOffset, box.end());
                    if ("hdlr".equals(mediaBox.type())) {
                        requireLength(mediaBox.payloadStart(), 12, mediaBox.end());
                        handler = ascii(data, mediaBox.payloadStart() + 8, 4);
                    } else if ("mdhd".equals(mediaBox.type())) {
                        mediaTimescale = parseMediaTimescale(data, mediaBox.payloadStart(), mediaBox.end());
                    } else if ("minf".equals(mediaBox.type())) {
                        int minfOffset = mediaBox.payloadStart();
                        while (minfOffset < mediaBox.end()) {
                            Box minfChild = readBox(data, minfOffset, mediaBox.end());
                            if ("stbl".equals(minfChild.type())) {
                                int tableOffset = minfChild.payloadStart();
                                while (tableOffset < minfChild.end()) {
                                    Box tableBox = readBox(data, tableOffset, minfChild.end());
                                    if ("stsd".equals(tableBox.type())) {
                                        sampleDescription = parseSampleDescription(data, tableBox);
                                    } else if ("stts".equals(tableBox.type())) {
                                        sampleTiming = parseSampleTiming(data, tableBox);
                                    }
                                    tableOffset = tableBox.end();
                                }
                            }
                            minfOffset = minfChild.end();
                        }
                    }
                    mediaOffset = mediaBox.end();
                }
            }
            offset = box.end();
        }

        if (handler == null) {
            return null;
        }
        if ("vide".equals(handler)) {
            if (sampleDescription == null || !sampleDescription.codec().startsWith("avc")) {
                throw new IllegalArgumentException("Use H.264 (AVC) video encoded in an MP4 file.");
            }
            double frameRate = sampleTiming == null || mediaTimescale == 0
                    ? Double.NaN
                    : sampleTiming.averageFrameRate(mediaTimescale);
            return new TrackMetadata(handler, sampleDescription.codec(), sampleDescription.width(),
                    sampleDescription.height(), frameRate, 0);
        }
        if ("soun".equals(handler)) {
            if (sampleDescription == null || !"mp4a".equals(sampleDescription.codec())
                    || !sampleDescription.aac()) {
                throw new IllegalArgumentException("Use AAC audio encoded in the MP4 file.");
            }
            return new TrackMetadata(handler, sampleDescription.codec(), 0, 0, Double.NaN,
                    sampleDescription.sampleRate());
        }
        return null;
    }

    private static SampleDescription parseSampleDescription(byte[] data, Box stsd) {
        int start = stsd.payloadStart();
        requireLength(start, 8, stsd.end());
        long entryCount = readUInt32(data, start + 4);
        int offset = start + 8;
        for (long index = 0; index < entryCount && offset < stsd.end(); index++) {
            Box entry = readBox(data, offset, stsd.end());
            if ("avc1".equals(entry.type()) || "avc3".equals(entry.type())) {
                requireLength(entry.payloadStart(), 28, entry.end());
                int width = readUInt16(data, entry.payloadStart() + 24);
                int height = readUInt16(data, entry.payloadStart() + 26);
                return new SampleDescription(entry.type(), width, height, 0, false);
            }
            if ("mp4a".equals(entry.type())) {
                requireLength(entry.payloadStart(), 28, entry.end());
                int sampleRate = (int) (readUInt32(data, entry.payloadStart() + 24) >>> 16);
                int childBoxesStart = entry.payloadStart() + 28;
                boolean aac = containsAacEsds(data, childBoxesStart, entry.end(), 0);
                return new SampleDescription(entry.type(), 0, 0, sampleRate, aac);
            }
            offset = entry.end();
        }
        return null;
    }

    private static boolean containsAacEsds(byte[] data, int start, int end, int depth) {
        if (depth > 4) {
            return false;
        }
        int offset = start;
        while (offset < end) {
            if (end - offset < 8) {
                return false;
            }
            Box child = readBox(data, offset, end);
            if ("esds".equals(child.type()) && hasAacObjectType(data, child.payloadStart(), child.end())) {
                return true;
            }
            if ("wave".equals(child.type())
                    && containsAacEsds(data, child.payloadStart(), child.end(), depth + 1)) {
                return true;
            }
            offset = child.end();
        }
        return false;
    }

    private static boolean hasAacObjectType(byte[] data, int start, int end) {
        if (end - start < 5) {
            return false;
        }
        // The first four bytes of esds are the FullBox version and flags.
        for (int offset = start + 4; offset < end; offset++) {
            if ((data[offset] & 0xff) != 0x04) {
                continue;
            }
            int cursor = offset + 1;
            long descriptorLength = 0;
            int lengthBytes = 0;
            int value;
            do {
                if (cursor >= end || lengthBytes == 4) {
                    break;
                }
                value = data[cursor++] & 0xff;
                descriptorLength = (descriptorLength << 7) | (value & 0x7f);
                lengthBytes++;
            } while ((value & 0x80) != 0);
            if (lengthBytes > 0 && cursor < end && descriptorLength > 0 && descriptorLength <= end - cursor
                    && (data[cursor] & 0xff) == 0x40) {
                return true;
            }
        }
        return false;
    }

    private static SampleTiming parseSampleTiming(byte[] data, Box stts) {
        int start = stts.payloadStart();
        requireLength(start, 8, stts.end());
        long entryCount = readUInt32(data, start + 4);
        if (entryCount > (stts.end() - (start + 8)) / 8) {
            throw new IllegalArgumentException("The selected MP4 video has invalid frame-rate metadata.");
        }
        double samples = 0;
        double ticks = 0;
        int offset = start + 8;
        for (long index = 0; index < entryCount; index++) {
            long sampleCount = readUInt32(data, offset);
            long sampleDelta = readUInt32(data, offset + 4);
            samples += sampleCount;
            ticks += (double) sampleCount * sampleDelta;
            offset += 8;
        }
        return new SampleTiming(samples, ticks);
    }

    private static long parseMediaTimescale(byte[] data, int start, int end) {
        requireLength(start, 20, end);
        int version = data[start] & 0xff;
        if (version == 0) {
            return readUInt32(data, start + 12);
        }
        if (version == 1) {
            requireLength(start, 32, end);
            return readUInt32(data, start + 20);
        }
        throw new IllegalArgumentException("The selected MP4 video uses unsupported media metadata.");
    }

    private static double parseMovieHeader(byte[] data, int start, int end) {
        if (start >= end) {
            throw new IllegalArgumentException("The selected MP4 video has invalid duration metadata.");
        }

        int version = data[start] & 0xff;
        long timescale;
        long duration;
        if (version == 0) {
            requireLength(start, 20, end);
            timescale = readUInt32(data, start + 12);
            duration = readUInt32(data, start + 16);
        } else if (version == 1) {
            requireLength(start, 32, end);
            timescale = readUInt32(data, start + 20);
            duration = readUInt64(data, start + 24);
        } else {
            throw new IllegalArgumentException("The selected MP4 video uses unsupported duration metadata.");
        }

        if (timescale == 0 || duration < 0) {
            throw new IllegalArgumentException("The selected MP4 video has invalid duration metadata.");
        }
        return (double) duration / timescale;
    }

    private static Box readBox(byte[] data, int offset, int parentEnd) {
        if (offset < 0 || parentEnd - offset < 8) {
            throw new IllegalArgumentException(INVALID_MP4);
        }

        long size = readUInt32(data, offset);
        String type = ascii(data, offset + 4, 4);
        int headerSize = 8;
        if (size == 1) {
            if (parentEnd - offset < 16) {
                throw new IllegalArgumentException(INVALID_MP4);
            }
            size = readUInt64(data, offset + 8);
            headerSize = 16;
        } else if (size == 0) {
            size = parentEnd - offset;
        }

        if (size < headerSize || size > parentEnd - offset) {
            throw new IllegalArgumentException(INVALID_MP4);
        }

        int end = offset + (int) size;
        return new Box(type, offset + headerSize, end);
    }

    private static String ascii(byte[] data, int offset, int length) {
        return new String(data, offset, length, StandardCharsets.US_ASCII);
    }

    private static int readUInt16(byte[] data, int offset) {
        return Short.toUnsignedInt(ByteBuffer.wrap(data, offset, 2)
                .order(ByteOrder.BIG_ENDIAN)
                .getShort());
    }

    private static long readUInt32(byte[] data, int offset) {
        return Integer.toUnsignedLong(ByteBuffer.wrap(data, offset, 4)
                .order(ByteOrder.BIG_ENDIAN)
                .getInt());
    }

    private static long readUInt64(byte[] data, int offset) {
        long value = ByteBuffer.wrap(data, offset, 8)
                .order(ByteOrder.BIG_ENDIAN)
                .getLong();
        if (value < 0) {
            throw new IllegalArgumentException("The selected MP4 video has unsupported media metadata.");
        }
        return value;
    }

    private static void requireLength(int start, int required, int end) {
        if (end - start < required) {
            throw new IllegalArgumentException(INVALID_MP4);
        }
    }

    public record Metadata(
            double durationSeconds,
            String videoCodec,
            int width,
            int height,
            double frameRate,
            String audioCodec,
            int audioSampleRate
    ) {
    }

    private record TrackMetadata(String handler, String codec, int width, int height,
                                 double frameRate, int sampleRate) {
    }

    private record SampleDescription(String codec, int width, int height, int sampleRate, boolean aac) {
    }

    private record SampleTiming(double samples, double ticks) {
        private double averageFrameRate(long timescale) {
            if (ticks <= 0 || timescale <= 0) {
                return Double.NaN;
            }
            return samples * timescale / ticks;
        }
    }

    private record Box(String type, int payloadStart, int end) {
    }
}
