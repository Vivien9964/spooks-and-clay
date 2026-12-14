import { useId, useState, type SubmitEvent } from "react"

import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import { nextStatuses } from "@/features/orders/orderTransitions"
import { updateOrderStatus } from "@/services/orders"
import { ApiError } from "@/services/http"
import type { Order, OrderStatus } from "@/types/order"


const CARRIERS = ["Sameday", "FAN Courier", "Cargus", "DPD", "GLS", "Posta Romana"]

type OrderStatusActionsProps = {
    order: Order
    onUpdated: (order: Order) => void
    onConflict: () => void
}


function OrderStatusActions({ order, onUpdated, onConflict }: OrderStatusActionsProps) {
    const [ isShipFormOpen, setIsShipFormOpen ] = useState(false)
    const [ carrier, setCarrier ] = useState("")
    const [ trackingNumber, setTrackingNumber ] = useState("")
    const [ isBusy, setIsBusy ] = useState(false)
    const [ actionError, setActionError ] = useState<string | null>(null)
    const carrierListId = useId()

    const allowed = nextStatuses[order.status]


    async function changeStatus(status: OrderStatus, shippingInfo?: { carrier: string; trackingNumber: string }) {
        setIsBusy(true)
        setActionError(null)

        try {
            onUpdated(await updateOrderStatus(order.id, status, shippingInfo))
            setIsShipFormOpen(false)
        } catch (error) {
            if (error instanceof ApiError && error.status === 409) {
                setActionError("This order was changed somewhere else. Showing the latest version.")
                onConflict()
            } else if (error instanceof ApiError && error.status === 400) {
                setActionError("Carrier and tracking number are both required.")
            } else {
                setActionError("Couldn't update the order. Please try again.")
            }
        } finally {
            setIsBusy(false)
        }
    }

    function handleShipSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        changeStatus("shipped", { carrier: carrier.trim(), trackingNumber: trackingNumber.trim() })
    }

    function handleDelivered() {
        if (!window.confirm(`Mark order #${order.id} as delivered? This can't be undone.`)) return
        changeStatus("delivered")
    }

    function handleCancel() {
        if (!window.confirm(`Cancel order #${order.id}? Its pieces go back on sale in the shop.`)) return
        changeStatus("cancelled")
    }


    return (
        <div className="flex flex-col gap-3">
            {isShipFormOpen ? (
                <form onSubmit={handleShipSubmit} className="flex flex-col gap-3">
                    <Input
                        label="Carrier"
                        value={carrier}
                        onChange={(event) => setCarrier(event.target.value)}
                        list={carrierListId}
                        required
                        maxLength={100}
                        autoFocus
                    />
                    <datalist id={carrierListId}>
                        {CARRIERS.map((name) => <option key={name} value={name} />)}
                    </datalist>
                    <Input
                        label="Tracking number"
                        value={trackingNumber}
                        onChange={(event) => setTrackingNumber(event.target.value)}
                        required
                        maxLength={100}
                    />
                    <div className="flex flex-wrap gap-2">
                        <Button type="submit" size="sm" disabled={isBusy}>
                            {isBusy ? "Saving..." : "Confirm shipped"}
                        </Button>
                        <Button type="button" variant="ghost" size="sm" disabled={isBusy} onClick={() => setIsShipFormOpen(false)}>
                            Back
                        </Button>
                    </div>
                </form>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {allowed.includes("shipped") && (
                        <Button size="sm" disabled={isBusy} onClick={() => setIsShipFormOpen(true)}>Mark as shipped</Button>
                    )}
                    {allowed.includes("delivered") && (
                        <Button size="sm" disabled={isBusy} onClick={handleDelivered}>Mark as delivered</Button>
                    )}
                    {allowed.includes("cancelled") && (
                        <Button variant="ghost" size="sm" disabled={isBusy} onClick={handleCancel}>Cancel order</Button>
                    )}
                </div>
            )}

            {actionError && <p role="alert" className="text-sm text-berry-700">{actionError}</p>}
        </div>
    )
}

export default OrderStatusActions