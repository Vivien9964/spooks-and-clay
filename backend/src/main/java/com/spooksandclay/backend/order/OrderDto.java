package com.spooksandclay.backend.order;

import java.util.List;

public record OrderDto(
        Long id,
        Long userId,
        String customerName,
        String customerEmail,
        OrderStatus status,
        String createdAt,
        String total,
        String currency,
        ShippingAddressDto shipping,
        String customerNote,
        List<OrderItemDto> items,
        String carrier,
        String trackingNumber,
        String shippedAt,
        String deliveredAt
) {
}
