import type { Order, OrderItem, OrderStatus } from "@/types/order"
import type { OrderDto, OrderItemDto, OrderStatusDto, Page, CreateOrderRequestDto } from "@/types/api"
import { http } from "@/services/http"


const statusMap: Record<OrderStatusDto, OrderStatus> = {
    PENDING: "pending",
    PAID: "paid",
    SHIPPED: "shipped",
    DELIVERED: "delivered",
    CANCELLED: "cancelled"
}

export async function getMyOrders(userId: number) : Promise<Order[]> {

    const res = await http<Page<OrderDto>>(`/orders?userId=${userId}&size=50&sort=createdAt,desc`)
    return res.content.map((order) => toOrder(order))
}

export async function getAdminOrders(): Promise<Order[]> {
    const res = await http<Page<OrderDto>>("/orders?size=100&sort=createdAt,desc")
    return res.content.map((order) => toOrder(order))
}


export async function createOrder(payload: CreateOrderRequestDto): Promise<Order> {
    const dto = await http<OrderDto>("/orders", { method: "POST", body: payload })
    return toOrder(dto)
}


export async function getOrderById(id: number): Promise<Order> {
    const dto = await http<OrderDto>(`/orders/${id}`)
    return toOrder(dto)
}


export function toOrder(dto: OrderDto): Order {

    return {
        id: dto.id,
        userId: dto.userId,
        customerName: dto.customerName,
        customerEmail: dto.customerEmail,
        status: statusMap[dto.status],
        orderedAt: dto.createdAt,
        total: Number(dto.total),
        currency: dto.currency,
        shipping: {
            ...dto.shipping,
            addressLine2: dto.shipping.addressLine2 ?? undefined,
            region: dto.shipping.region ?? undefined
        },
        customerNote: dto.customerNote ?? undefined,
        items: dto.items.map((item) => toOrderItem(item))
    }
}


function toOrderItem(dto: OrderItemDto): OrderItem {
    return {
        productId: dto.productId,
        productName: dto.productName,
        unitPrice: Number(dto.price),
        quantity: dto.quantity,
        imageSrc: dto.imageSrc ?? undefined
    }
}
