import { useState, useEffect } from "react"
import type { Order } from "@/types/order"
import type { RequestStatus } from "@/types/api"
import { getOrderById } from "@/services/orders"


export function useAdminOrderDetail(id: number) {

    const [ order, setOrder ] = useState<Order | null>(null)
    const [ loadingStatus, setLoadingStatus ] = useState<RequestStatus>("loading")
    const [ reloadKey, setReloadKey ] = useState(0)

    useEffect(() => {
        let ignore = false

        async function loadData() {
            try {
                const data = await getOrderById(id)
                if (!ignore) {
                    setOrder(data)
                    setLoadingStatus("success")
                }
            } catch {
                if (!ignore) setLoadingStatus("error")
            }
        }

        loadData()

        return () => { ignore = true }

    }, [id, reloadKey])

    function refetch() {
        setLoadingStatus("loading")
        setReloadKey((key) => key + 1)
    }

    return { order, loadingStatus, refetch, replaceOrder: setOrder }
}