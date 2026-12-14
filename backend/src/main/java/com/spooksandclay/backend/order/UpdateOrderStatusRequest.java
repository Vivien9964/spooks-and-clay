package com.spooksandclay.backend.order;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.AssertTrue;

public record UpdateOrderStatusRequest(
        @NotNull OrderStatus status,
        @Size(max = 100) String carrier,
        @Size(max = 100) String trackingNumber
) {

    @AssertTrue(message = "Carrier and tracking number are required when marking an order as shipped")
    public boolean isShippingInfoSetWhenShipped() {
        return status != OrderStatus.SHIPPED || (hasText(carrier) && hasText(trackingNumber));
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

}
