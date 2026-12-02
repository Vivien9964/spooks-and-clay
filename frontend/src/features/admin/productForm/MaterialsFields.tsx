import { useState, type KeyboardEvent } from "react"
import { useController, useFormContext } from "react-hook-form"
import { Check, X } from "lucide-react"
import { toast } from "sonner"
import clsx from "clsx"

import Input from "@/components/ui/Input"
import Button from "@/components/ui/Button"
import type { ProductFormValues } from "@/features/admin/productForm/productSchema"
import {
    fieldsetClasses, legendClasses, errorClasses, hintClasses,
    checkboxLabelClasses, checkboxClasses, pillClasses, pillOnClasses, pillOffClasses,
} from "@/features/admin/productForm/formStyles"
import { normaliseMaterial, sameMaterial, uniqueMaterials } from "@/features/admin/productForm/materialPresets"
import { useMaterials } from "@/hooks/useMaterials"


function MaterialsFields() {
    const { control } = useFormContext<ProductFormValues>()
    const { field, fieldState } = useController({ control, name: "materials" })
    const selected = field.value

    const { materials, loadingStatus, refetch, addMaterial, removeMaterial } = useMaterials()

    const [isAdding, setIsAdding] = useState(false)
    const [draft, setDraft] = useState("")
    const [keepForLater, setKeepForLater] = useState(false)
    const [draftError, setDraftError] = useState("")

    // Saved materials first, then the new ones later
    const pills = uniqueMaterials([...materials.map((m) => m.name), ...selected])

    const isSelected = (name: string) => selected.some((m) => sameMaterial(m, name))
    const findSaved = (name: string) => materials.find((m) => sameMaterial(m.name, name))

    function toggle(name: string) {
        field.onChange(
            isSelected(name)
                ? selected.filter((m) => !sameMaterial(m, name))
                : [...selected, name]
        )
    }

    function closeDraft() {
        setIsAdding(false)
        setDraft("")
        setKeepForLater(false)
        setDraftError("")
    }

    async function addDraft() {
        const name = normaliseMaterial(draft)

        if (!name) {
            setDraftError("Write a material first")
            return
        }
        if (name.length > 100) {
            setDraftError("Keep it under 100 characters")
            return
        }

        // The product gets the material straight away, saving to the list happens on the side
        if (!isSelected(name)) field.onChange([...selected, name])
        const shouldSave = keepForLater && !findSaved(name)
        closeDraft()

        if (shouldSave) {
            try {
                await addMaterial(name)
            } catch {
                toast.error(`"${name}" is on this product, but couldn't be saved to your list`)
            }
        }
    }

    async function forget(id: number, name: string) {
        if (!window.confirm(`Remove "${name}" from your saved materials? Products that use it keep it.`)) return
        try {
            await removeMaterial(id)
        } catch {
            toast.error(`Couldn't remove "${name}". Please try again.`)
        }
    }

    // Enter would submit the whole product form, so it adds the material instead
    function handleDraftKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === "Enter") {
            event.preventDefault()
            addDraft()
        }
        if (event.key === "Escape") closeDraft()
    }

    return (
        <fieldset className={fieldsetClasses}>
            <legend className={legendClasses}>Materials</legend>

            {loadingStatus === "loading" && materials.length === 0 && (
                <p role="status" className={hintClasses}>Loading your materials...</p>
            )}

            {loadingStatus === "error" && (
                <div role="alert" className="flex flex-wrap items-center gap-3">
                    <p className={hintClasses}>Couldn't load your saved materials. You can still add them by hand.</p>
                    <Button type="button" variant="secondary" size="sm" onClick={refetch}>Try again</Button>
                </div>
            )}

            {/* Pills - click to add to product, click again to remove it */}
            <div className="flex flex-wrap gap-2">
                {pills.map((name) => {
                    const on = isSelected(name)
                    const saved = findSaved(name)
                    return (
                        <span key={name.toLowerCase()} className="inline-flex items-center gap-1">
                            <button
                                type="button"
                                aria-pressed={on}
                                onClick={() => toggle(name)}
                                className={clsx(pillClasses, on ? pillOnClasses : pillOffClasses)}
                            >
                                {on && <Check size={14} aria-hidden="true" />}
                                {name}
                            </button>
                            {saved && (
                                <button
                                    type="button"
                                    onClick={() => forget(saved.id, saved.name)}
                                    aria-label={`Remove ${saved.name} from my saved materials`}
                                    className="p-1 rounded-full text-bark-500 hover:text-berry-500 hover:bg-cream-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pumpkin-700"
                                >
                                    <X size={14} aria-hidden="true" />
                                </button>
                            )}
                        </span>
                    )
                })}
            </div>

            {/* Preview of the order shown on the product page */}
            {selected.length > 0 && (
                <p className={hintClasses}>On the product page: {selected.join(", ")}</p>
            )}

            {fieldState.error?.message && <p className={errorClasses}>{fieldState.error.message}</p>}

            {/* New material */}
            {isAdding ? (
                <div className="flex flex-col gap-3 rounded-2xl bg-cream-100 p-4">
                    <Input
                        label="New material"
                        value={draft}
                        maxLength={100}
                        autoFocus
                        error={draftError || undefined}
                        onChange={(event) => {
                            setDraft(event.target.value)
                            setDraftError("")
                        }}
                        onKeyDown={handleDraftKeyDown}
                    />
                    <label className={checkboxLabelClasses}>
                        <input
                            type="checkbox"
                            className={checkboxClasses}
                            checked={keepForLater}
                            onChange={(event) => setKeepForLater(event.target.checked)}
                        />
                        Keep in my list for next time
                    </label>
                    <div className="flex gap-2">
                        <Button type="button" size="sm" onClick={addDraft}>Add</Button>
                        <Button type="button" variant="ghost" size="sm" onClick={closeDraft}>Cancel</Button>
                    </div>
                </div>
            ) : (
                <Button
                    type="button" variant="secondary" size="sm" className="self-start"
                    onClick={() => setIsAdding(true)}
                >
                    Add another material
                </Button>
            )}
        </fieldset>
    )
}

export default MaterialsFields