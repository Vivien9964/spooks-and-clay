import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ChevronLeft, Copy, Check } from "lucide-react"

import Button from "@/components/ui/Button"
import { buttonClasses, textLinkClasses } from "@/components/ui/buttonStyles"
import OrderStatusBadge from "@/features/orders/OrderStatusBadge"
import { useAdminOrderDetail } from "@/hooks/useAdminOrderDetail"
import { formatLei } from "@/utils/price"
import { formatDate } from "@/utils/date"
import { imageUrl, IMAGE_SIZES } from "@/utils/images"
import type { ShippingAddress } from "@/types/order"
import OrderStatusActions from "@/features/orders/OrderStatusActions"
import { nextStatuses } from "@/features/orders/orderTransitions"


// Address
function addressLines(shipping: ShippingAddress): string[] {
    const lines = [shipping.recipientName, shipping.street]
    if (shipping.addressLine2) lines.push(shipping.addressLine2)
    lines.push(`${shipping.postalCode} ${shipping.city}`)
    if (shipping.region) lines.push(shipping.region)
    lines.push(shipping.country)
    return lines
}

const cardClasses = "bg-cream-50 rounded-2xl shadow-soft p-5"
const cardTitleClasses = "font-heading font-semibold text-lg text-bark-900 mb-3"


function AdminOrderDetailPage() {
    const { id } = useParams()
    const { order, loadingStatus, refetch, replaceOrder } = useAdminOrderDetail(Number(id))
    const [ copied, setCopied ] = useState(false)

    async function copyAddress() {
        if (!order) return
        await navigator.clipboard.writeText([...addressLines(order.shipping), order.shipping.phone].join("\n"))
        setCopied(true)
    }

    return (
        <section className="max-w-5xl">
            <Link to="/admin/orders" className={buttonClasses("ghost", "-ml-3 mb-4", "sm")}>
                <ChevronLeft size={16} aria-hidden="true" />
                All orders
            </Link>

            {loadingStatus === "loading" && !order && (
                <p role="status" className="text-bark-700">Loading order...</p>
            )}

            {loadingStatus === "error" && (
                <div role="alert" className="flex flex-wrap items-center gap-3 text-bark-700">
                    <p>Couldn't load this order.</p>
                    <Button variant="secondary" size="sm" onClick={refetch}>Try again</Button>
                </div>
            )}

            {order && (
                <>
                    <div className="flex flex-wrap items-center gap-3 mb-6">
                        <h1 className="font-heading font-semibold text-2xl text-bark-900">Order #{order.id}</h1>
                        <OrderStatusBadge status={order.status} />
                        <p className="text-sm text-bark-700 w-full">
                            Placed on <time dateTime={order.orderedAt}>{formatDate(order.orderedAt, "long")}</time>
                        </p>
                    </div>

                    <div className="grid md:grid-cols-[1fr_20rem] gap-6 items-start">

                        <div className="flex flex-col gap-6">
                            {order.customerNote && (
                                <div className="bg-honey-100 rounded-2xl p-5">
                                    <h2 className={cardTitleClasses}>Note from the customer</h2>
                                    <p className="text-bark-900 whitespace-pre-line">{order.customerNote}</p>
                                </div>
                            )}

                            <div className={cardClasses}>
                                <h2 className={cardTitleClasses}>Items</h2>
                                <ul className="flex flex-col divide-y divide-cream-200">
                                    {order.items.map((item) => (
                                        <li key={item.productId} className="flex items-center gap-4 py-3">
                                            {item.imageSrc ? (
                                                <img src={imageUrl(item.imageSrc, IMAGE_SIZES.thumb)} alt="" className="w-16 h-16 rounded-xl object-cover" />
                                            ) : (
                                                <div className="w-16 h-16 rounded-xl bg-cream-200" aria-hidden="true" />
                                            )}
                                            <span className="flex-1 text-bark-900">
                                                {item.productName}
                                                {item.quantity > 1 && ` x${item.quantity}`}
                                            </span>
                                            <span className="font-semibold text-bark-900">{formatLei(item.unitPrice * item.quantity)}</span>
                                        </li>
                                    ))}
                                </ul>
                                <div className="flex justify-between items-baseline pt-3 border-t border-cream-200">
                                    <span className="font-semibold text-bark-700">Total</span>
                                    <span className="font-heading font-semibold text-xl text-bark-900">{formatLei(order.total)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-6">
                                                        {nextStatuses[order.status].length > 0 && (
                                <div className={cardClasses}>
                                    <h2 className={cardTitleClasses}>Next step</h2>
                                    <OrderStatusActions order={order} onUpdated={replaceOrder} onConflict={refetch} />
                                </div>
                            )}

                            {order.shippedAt && (
                                <div className={cardClasses}>
                                    <h2 className={cardTitleClasses}>Shipping</h2>
                                    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-bark-900">
                                        <dt className="text-bark-700">Carrier</dt>
                                        <dd>{order.carrier}</dd>
                                        <dt className="text-bark-700">Tracking</dt>
                                        <dd className="break-all">{order.trackingNumber}</dd>
                                        <dt className="text-bark-700">Shipped</dt>
                                        <dd><time dateTime={order.shippedAt}>{formatDate(order.shippedAt, "long")}</time></dd>
                                        {order.deliveredAt && (
                                            <>
                                                <dt className="text-bark-700">Delivered</dt>
                                                <dd><time dateTime={order.deliveredAt}>{formatDate(order.deliveredAt, "long")}</time></dd>
                                            </>
                                        )}
                                    </dl>
                                </div>
                            )}
                            
                            <div className={cardClasses}>
                                <h2 className={cardTitleClasses}>Ship to</h2>
                                <address className="not-italic text-bark-900 leading-relaxed">
                                    {addressLines(order.shipping).map((line) => (
                                        <span key={line} className="block">{line}</span>
                                    ))}
                                    <a href={`tel:${order.shipping.phone}`} className={textLinkClasses}>{order.shipping.phone}</a>
                                </address>
                                <Button variant="secondary" size="sm" className="mt-4" onClick={copyAddress}>
                                    {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                                    {copied ? "Copied" : "Copy address"}
                                </Button>
                            </div>

                            <div className={cardClasses}>
                                <h2 className={cardTitleClasses}>Customer</h2>
                                <p className="text-bark-900">{order.customerName}</p>
                                <a href={`mailto:${order.customerEmail}`} className={`${textLinkClasses} break-all`}>
                                    {order.customerEmail}
                                </a>
                            </div>
                        </div>

                    </div>
                </>
            )}
        </section>
    )
}

export default AdminOrderDetailPage