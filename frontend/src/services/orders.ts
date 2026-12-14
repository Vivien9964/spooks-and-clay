import type { Order, OrderItem, OrderStatus } from "@/types/order"
import type { OrderDto, OrderItemDto, OrderStatusDto, Page, CreateOrderRequestDto, UpdateOrderStatusRequestDto } from "@/types/api"
import { http } from "@/services/http"


const statusMap: Record<OrderStatusDto, OrderStatus> = {
    PENDING: "pending",
    PAID: "paid",
    SHIPPED: "shipped",
    DELIVERED: "delivered",
    CANCELLED: "cancelled"
}

const statusToDto: Record<OrderStatus, OrderStatusDto> = {
    pending: "PENDING",
    paid: "PAID",
    shipped: "SHIPPED",
    delivered: "DELIVERED",
    cancelled: "CANCELLED"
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

export async function updateOrderStatus(
    id: number,
    status: OrderStatus,
    shippingInfo?: { carrier: string; trackingNumber: string }
): Promise<Order> {
    const body: UpdateOrderStatusRequestDto = { status: statusToDto[status], ...shippingInfo }
    const dto = await http<OrderDto>(`/orders/${id}/status`, { method: "PATCH", body })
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
        carrier: dto.carrier ?? undefined,
        trackingNumber: dto.trackingNumber ?? undefined,
        shippedAt: dto.shippedAt ?? undefined,
        deliveredAt: dto.deliveredAt ?? undefined,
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
