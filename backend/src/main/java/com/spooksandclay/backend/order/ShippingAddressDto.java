package com.spooksandclay.backend.order;

public record ShippingAddressDto(
        String recipientName,
        String street,
        String city,
        String region,
        String postalCode,
        String country,
        String phone
) {
}
