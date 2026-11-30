import { useFieldArray, useFormContext } from "react-hook-form"
import { X } from "lucide-react"

import Input from "@/components/ui/Input"
import Button from "@/components/ui/Button"
import type { ProductFormValues } from "@/features/admin/productForm/productSchema"
import { fieldsetClasses, legendClasses, errorClasses } from "@/features/admin/productForm/formStyles"


function MaterialsFields() {
    const { register, control, formState: { errors } } = useFormContext<ProductFormValues>()
    const { fields, append, remove } = useFieldArray({ control, name: "materials" })

    return (
        <fieldset className={fieldsetClasses}>
            <legend className={legendClasses}>Materials</legend>

            {fields.map((field, index) => (
                <div key={field.id} className="flex items-start gap-2">
                    <div className="flex-1">
                        <Input
                            label={`Material ${index + 1}`}
                            error={errors.materials?.[index]?.value?.message}
                            {...register(`materials.${index}.value`)}
                        />
                    </div>
                    <Button
                        type="button" variant="ghost" size="sm"
                        disabled={fields.length === 1}
                        onClick={() => remove(index)}
                        aria-label={`Remove material ${index + 1}`}
                    >
                        <X size={16} aria-hidden="true" />
                    </Button>
                </div>
            ))}

            {errors.materials?.root?.message && <p className={errorClasses}>{errors.materials.root.message}</p>}

            <Button
                type="button" variant="secondary" size="sm" className="self-start"
                onClick={() => append({ value: "" })}
            >
                Add material
            </Button>
        </fieldset>
    )
}

export default MaterialsFields