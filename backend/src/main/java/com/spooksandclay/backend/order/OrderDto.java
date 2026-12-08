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
        List<OrderItemDto> items
) {
}
