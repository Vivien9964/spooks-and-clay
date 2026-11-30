import { useState, useEffect } from "react"
import type { Product } from "@/types/product"
import type { RequestStatus } from "@/types/api"
import { getAdminProductById } from "@/services/adminProducts"


// id null means new product, so there is nothing to load
export function useAdminProduct(id: number | null) {

    const [ product, setProduct ] = useState<Product | null>(null)
    const [ loadingStatus, setLoadingStatus ] = useState<RequestStatus>(id === null ? "success" : "loading")
    const [ reloadKey, setReloadKey ] = useState(0)

    useEffect(() => {
        if (id === null) return

        let ignore = false

        async function loadData(productId: number) {
            try {
                const data = await getAdminProductById(productId)
                if (!ignore) {
                    setProduct(data)
                    setLoadingStatus("success")
                }
            } catch {
                if (!ignore) {
                    setLoadingStatus("error")
                }
            }
        }

        loadData(id)

        return () => { ignore = true }

    }, [id, reloadKey])

    function refetch() {
        setLoadingStatus("loading")
        setReloadKey((key) => key + 1)
    }

    return { product, loadingStatus, refetch }
}
