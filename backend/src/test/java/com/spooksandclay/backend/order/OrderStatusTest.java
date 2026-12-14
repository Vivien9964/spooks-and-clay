package com.spooksandclay.backend.order;

import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class OrderStatusTest {

    private static final Set<String> ALLOWED = Set.of(
            "PENDING->PAID", "PENDING->SHIPPED", "PENDING->CANCELLED",
            "PAID->SHIPPED", "PAID->CANCELLED",
            "SHIPPED->DELIVERED"
    );

    @Test
    void onlyTheAllowedTransitionsAreAllowed() {
        for (OrderStatus from : OrderStatus.values()) {
            for (OrderStatus to : OrderStatus.values()) {
                boolean expected = ALLOWED.contains(from + "->" + to);
                assertThat(from.canMoveTo(to)).as(from + " -> " + to).isEqualTo(expected);
            }
        }
    }
}