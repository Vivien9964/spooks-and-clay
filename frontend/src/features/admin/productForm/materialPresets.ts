// Remove spaces
export function normaliseMaterial(name: string): string {
    return name.trim().replace(/\s+/g, " ")
}

// Wood and wood count as the same material
export function sameMaterial(mta: string, mtb: string): boolean {
    return mta.toLowerCase() === mtb.toLowerCase()
}

// Keep the first spelling of each material, duplicates are dropped
export function uniqueMaterials(names: readonly string[]): string[] {
    const seen = new Set<string>()
    return names.filter((name) => {
        const key = name.toLowerCase()
        if (seen.has(key)) return false
        seen.add(key)
        return true
    })
}