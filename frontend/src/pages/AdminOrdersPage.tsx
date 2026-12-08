import { useState } from "react"
import clsx from "clsx"
import { Link } from "react-router-dom"


import Button from "@/components/ui/Button"
import { buttonClasses } from "@/components/ui/buttonStyles"
import { imageUrl, IMAGE_SIZES } from "@/utils/images"
import OrderStatusBadge from "@/features/orders/OrderStatusBadge"
import { useAdminOrders } from "@/hooks/useAdminOrders"
import { formatLei } from "@/utils/price"
import { formatDate } from "@/utils/date"
import type { OrderStatus } from "@/types/order"


// To ship includes pending because there is no payment step yet.
const filters: { id: string; label: string; statuses: OrderStatus[] }[] = [
    { id: "toShip", label: "To ship", statuses: ["pending", "paid"] },
    { id: "shipped", label: "Shipped", statuses: ["shipped"] },
    { id: "delivered", label: "Delivered", statuses: ["delivered"] },
    { id: "cancelled", label: "Cancelled", statuses: ["cancelled"] },
    { id: "all", label: "All", statuses: ["pending", "paid", "shipped", "delivered", "cancelled"] },
]


function AdminOrdersPage() {
    const { orders, loadingStatus, errors, refetch } = useAdminOrders()
    const [ activeFilter, setActiveFilter ] = useState(filters[0])

    const visibleOrders = orders.filter((order) => activeFilter.statuses.includes(order.status))

    return (
        <section className="max-w-5xl">
            <h1 className="font-heading font-semibold text-2xl text-bark-900 mb-6">Orders</h1>
            {/* Filter pills */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
                {filters.map((filter) => {
                    const isActive = filter === activeFilter
                    const count = orders.filter((order) => filter.statuses.includes(order.status)).length
                    return (
                        <button
                            key={filter.id}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => setActiveFilter(filter)}
                            className={clsx(
                                "shrink-0 px-4 py-1.5 rounded-full font-body text-sm font-medium transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pumpkin-700",
                                isActive
                                    ? "bg-bark-900 text-cream-50 shadow-soft"
                                    : "bg-cream-50 text-bark-700 shadow-soft hover:bg-honey-100 hover:text-bark-900"
                            )}
                        >
                            {filter.label}
                            {loadingStatus === "success" && ` (${count})`}
                        </button>
                    )
                })}
            </div>

            {loadingStatus === "loading" && orders.length === 0 && (
                <p role="status" className="text-bark-700">Loading orders...</p>
            )}

            {loadingStatus === "error" && (
                <div role="alert" className="flex flex-wrap items-center gap-3 text-bark-700">
                    <p>{errors}</p>
                    <Button variant="secondary" size="sm" onClick={refetch}>Try again</Button>
                </div>
            )}

            {loadingStatus === "success" && visibleOrders.length === 0 && (
                <p className="text-bark-700">No orders here.</p>
            )}

            {visibleOrders.length > 0 && (
                <div className="overflow-x-auto rounded-2xl bg-cream-50 shadow-soft">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-cream-300 text-bark-700">
                            <tr>
                                <th scope="col" className="p-3">Order</th>
                                <th scope="col" className="p-3">Customer</th>
                                <th scope="col" className="p-3">Ship to</th>
                                <th scope="col" className="p-3">Items</th>
                                <th scope="col" className="p-3">Total</th>
                                <th scope="col" className="p-3">Status</th>
                                <th scope="col" className="p-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleOrders.map((order) => (
                                <tr key={order.id} className="border-b border-cream-200 last:border-0 align-top">
                                    <td className="p-3 whitespace-nowrap">
                                        <p className="font-bold text-bark-900">#{order.id}</p>
                                        <p className="text-xs text-bark-700">
                                            <time dateTime={order.orderedAt}>{formatDate(order.orderedAt)}</time>
                                        </p>
                                    </td>
                                    <td className="p-3">
                                        <p className="text-bark-900">{order.customerName}</p>
                                        <p className="text-xs text-bark-700 break-all">{order.customerEmail}</p>
                                    </td>
                                    <td className="p-3 text-bark-900">
                                        {order.shipping.city}, {order.shipping.country}
                                    </td>
                                    <td className="p-3 text-bark-900">
                                        <ul>
                                            {order.items.map((item) => (
                                                <li key={item.productId} className="flex items-center gap-2 py-0.5">
                                                    {item.imageSrc && (
                                                        <img src={imageUrl(item.imageSrc, IMAGE_SIZES.thumb)} alt="" className="w-10 h-10 rounded-lg object-cover" />
                                                    )}
                                                    <span>
                                                        {item.productName}
                                                        {item.quantity > 1 && ` x${item.quantity}`}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </td>
                                    <td className="p-3 whitespace-nowrap text-bark-900">{formatLei(order.total)}</td>
                                    <td className="p-3">
                                        <OrderStatusBadge status={order.status} />
                                    </td>
                                    <td className="p-3">
                                        <Link
                                            to={`/admin/orders/${order.id}`}
                                            className={buttonClasses("secondary", "whitespace-nowrap", "sm")}
                                            aria-label={`See details of order ${order.id}`}
                                        >
                                            See details
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    )
}

export default AdminOrdersPage