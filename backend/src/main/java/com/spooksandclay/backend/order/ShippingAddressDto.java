package com.spooksandclay.backend.order;

public record ShippingAddressDto(
        String recipientName,
        String street,
        String addressLine2,
        String city,
        String region,
        String postalCode,
        String country,
        String phone
) {
}
