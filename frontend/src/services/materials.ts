
import { http } from "@/services/http"
import type { MaterialDto } from "@/types/api"

export function getMaterials(): Promise<MaterialDto[]> {
    return http<MaterialDto[]>("/materials") 
}

export function createMaterial(name: string): Promise<MaterialDto> {
    return http<MaterialDto>("/materials", { method: "POST", body: { name }})
}

export function deleteMaterial(id: number): Promise<void> {
    return http<void>(`/materials/${id}`, { method: "DELETE" })
}