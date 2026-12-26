package com.powerme.powermebackend.dto;

import org.springframework.data.domain.Page;

import java.util.List;

public record PagedResponse<T>(List<T> items, int page, int size, long totalElements, boolean hasMore) {

    public static <T> PagedResponse<T> from(Page<T> result) {
        return new PagedResponse<>(
                result.getContent(), result.getNumber(), result.getSize(),
                result.getTotalElements(), result.hasNext());
    }

    public static <T> PagedResponse<T> fromList(List<T> items, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, size);
        long start = (long) safePage * safeSize;
        int from = (int) Math.min(start, items.size());
        int to = Math.min(from + safeSize, items.size());
        return new PagedResponse<>(items.subList(from, to), safePage, safeSize,
                items.size(), to < items.size());
    }
}
