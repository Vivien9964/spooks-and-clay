import type { OrderStatus } from "@/types/order"

export const nextStatuses: Record<OrderStatus, OrderStatus[]> = {
    pending: ["shipped", "cancelled"],
    paid: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: []
}