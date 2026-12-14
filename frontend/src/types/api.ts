import type { Category, ProductImage } from "@/types/product"
import type { User } from "@/types/user"


export type RequestStatus = "loading" | "success" | "error"
export type OrderStatusDto = "PENDING" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED"

export type ProductDto = {
    readonly id: number;
    name: string;
    category: Category;
    shortDesc: string;
    longDesc: string;
    price: string;  
    onSale: boolean;
    discountPercent: number | null;    
    stockCount: number;
    images: ProductImage[];
    slug: string;  
    createdAt: string;
    featured: boolean;
    heightCm: number | null;
    widthCm: number | null;
    weightG: number | null;
    materials: string[];
    active: boolean;
}


export type ShippingAddressDto = {
    recipientName: string;
    street: string;
    addressLine2: string | null;
    city: string;
    region: string | null;
    postalCode: string;
    country: string;
    phone: string;
}


export type OrderDto = {
    readonly id: number;
    userId: number;
    customerName: string;
    customerEmail: string;
    status: OrderStatusDto;
    createdAt: string;
    total: string;
    currency: string;
    shipping: ShippingAddressDto;
    customerNote: string | null;
    items: OrderItemDto[];
    carrier: string | null;
    trackingNumber: string | null;
    shippedAt: string | null;
    deliveredAt: string | null;   
}

export type UpdateOrderStatusRequestDto = {
    status: OrderStatusDto;
    carrier?: string;
    trackingNumber?: string;
}

export type OrderItemRequestDto = {
    productId: number;
    quantity: number;
}

export type CreateOrderRequestDto = {
    items: OrderItemRequestDto[];
    recipientName: string;
    street: string;
    city: string;
    region?: string;
    postalCode: string;
    country: string;
    phone: string;
    addressLine2?: string;
    customerNote?: string;
}

export type OrderItemDto = {
    readonly id: number;
    productId: number;
    productName: string;
    imageSrc: string | null;
    price: string;
    quantity: number;
}

export type Page<T> = {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export type ApiError = {
    status: number;
    message: string;
    fieldErrors?: Record<string, string[]>;
}

export type AuthResponse = {
    token: string;
    user: User;
}

export type UserDto = {
    id: number;
    name: string;
    email: string;
    role: string;
    createdAt: string;
}

export type AuthResponseDto = {
    token: string;
    user: UserDto;
}

export type UploadTicketDto = {
    uploadUrl: string;
    fields: Record<string, string>;
}

export type CreateProductRequestDto = {
    name: string;
    slug: string;
    shortDesc: string;
    longDesc: string;
    price: number;
    onSale: boolean;
    discountPercent: number | null;
    stockCount: number;
    category: Category;
    images: ProductImage[];
    featured: boolean;
    active: boolean;
    heightCm: number | null;
    widthCm: number | null;
    weightG: number | null;
    materials: string[];
}

export type MaterialDto = {
    id: number
    name: string
}
