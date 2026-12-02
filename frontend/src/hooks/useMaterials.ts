
import { useState, useEffect } from "react"
import type { MaterialDto, RequestStatus } from "@/types/api"
import { getMaterials, createMaterial, deleteMaterial } from "@/services/materials"

export function useMaterials() {

    const[ materials, setMaterials ] = useState<MaterialDto[]>([])
    const [ loadingStatus, setLoadingStatus ] = useState<RequestStatus>("loading")
    const [ reloadKey, setReloadKey ] = useState(0)

    useEffect(() => {
        let ignore = false

        async function loadData() {
            try {
                const data = await getMaterials()

                if(!ignore) {
                    setMaterials(data)
                    setLoadingStatus("success")
                }
            } catch {
                if(!ignore) {
                    setLoadingStatus("error")
                }
            }
        }

        loadData()

        return () => { ignore = true }

    }, [reloadKey])

    
    function refetch() {
        setLoadingStatus("loading")
        setReloadKey((key) => key + 1)
    }

    async function addMaterial(name: string) {
        const created = await createMaterial(name)
        setMaterials((current) =>
            current.some((m) => m.id === created.id) ? current : [...current, created]
        )
    }

    async function removeMaterial(id: number) {
        await deleteMaterial(id)
        setMaterials((current) => current.filter((m) => m.id !== id))
    }

    return { materials, loadingStatus, refetch, addMaterial, removeMaterial }
}