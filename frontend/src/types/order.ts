

export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled"

export type OrderItem = {
    productId: number;
    productName: string;
    imageSrc?: string;
    unitPrice: number;
    quantity: number;
    variant?: string;
}

export type ShippingAddress = {
    recipientName: string;
    street: string;
    addressLine2?: string;
    city: string;
    region?: string;
    postalCode: string;
    country: string;
    phone: string;
}

export type Order = {
    id: number;
    userId: number;
    customerName: string;
    customerEmail: string;
    items: OrderItem[];
    status: OrderStatus;
    orderedAt: string;
    total: number;
    currency: string;
    shipping: ShippingAddress;
    customerNote?: string;
    carrier?: string;
    trackingNumber?: string;
    shippedAt?: string;
    deliveredAt?: string;
}