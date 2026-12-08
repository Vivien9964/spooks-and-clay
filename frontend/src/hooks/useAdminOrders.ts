import { useState, useEffect } from "react"
import type { Order } from "@/types/order"
import type { RequestStatus } from "@/types/api"
import { getAdminOrders } from "@/services/orders"
 

export function useAdminOrders() {

    const [ orders, setOrders ] = useState<Order[]>([])
    const [ loadingStatus, setLoadingStatus ] = useState<RequestStatus>("loading")
    const [ errors, setErrors ] = useState<string | null>(null)
    const [ reloadKey, setReloadKey ] = useState(0)


    useEffect(() => {
        
        let ignore = false

        async function loadData() {

            try {
                const data = await getAdminOrders()

                if(!ignore) {
                    setOrders(data)
                    setLoadingStatus("success")
                }
            } catch {
                
                if(!ignore) {
                    setLoadingStatus("error")
                    setErrors("Failed to load orders!")
                }
            }
        }

        loadData()

        return () => { ignore = true }

    }, [reloadKey])

    function refetch() {
        setLoadingStatus("loading")
        setErrors(null)
        setReloadKey((key) => key + 1)
    }

    return {
        orders, 
        loadingStatus,
        errors,
        refetch
    }
}