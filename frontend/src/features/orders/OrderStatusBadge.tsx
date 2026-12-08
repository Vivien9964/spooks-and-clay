import type { ElementType } from "react"
import { PackageCheck, Truck, Clock, XCircle, CreditCard } from "lucide-react"

import Badge from "@/components/ui/Badge"
import type { OrderStatus } from "@/types/order"


// Styling options for order status
const statusVariantMap: Record<OrderStatus, "positive" | "payment" | "neutral" | "warning"> = {
    delivered: "positive",
    shipped: "neutral",
    paid: "payment",
    pending: "warning",
    cancelled: "warning",
}

// Icons for order status
const statusIconMap: Record<OrderStatus, ElementType> = {
    delivered: PackageCheck,
    shipped: Truck,
    paid: CreditCard,
    pending: Clock,
    cancelled: XCircle,
}

function OrderStatusBadge({ status }: { status: OrderStatus }) {
    const StatusIcon = statusIconMap[status]
    return (
        <Badge variant={statusVariantMap[status]} className="inline-flex items-center gap-1 capitalize">
            <StatusIcon className="w-3 h-3" aria-hidden="true" />
            {status}
        </Badge>
    )
}

export default OrderStatusBadge