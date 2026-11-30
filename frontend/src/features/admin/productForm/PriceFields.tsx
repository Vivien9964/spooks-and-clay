import { useFormContext, useWatch } from "react-hook-form"

import Input from "@/components/ui/Input"
import type { ProductFormValues } from "@/features/admin/productForm/productSchema"
import { fieldsetClasses, legendClasses, checkboxLabelClasses, checkboxClasses } from "@/features/admin/productForm/formStyles"


function PriceFields() {
    const { register, control, formState: { errors } } = useFormContext<ProductFormValues>()
    const onSale = useWatch({ control, name: "onSale" })

    return (
        <fieldset className={fieldsetClasses}>
            <legend className={legendClasses}>Price and stock</legend>

            <div className="grid sm:grid-cols-2 gap-4">
                <Input
                    label="Price (Lei)" type="number" step="0.01" min="0" inputMode="decimal"
                    error={errors.price?.message}
                    {...register("price", { valueAsNumber: true })}
                />
                <Input
                    label="Stock" type="number" step="1" min="0"
                    error={errors.stockCount?.message}
                    {...register("stockCount", { valueAsNumber: true })}
                />
            </div>

            <label className={checkboxLabelClasses}>
                <input type="checkbox" className={checkboxClasses} {...register("onSale")} />
                On sale
            </label>

            {onSale && (
                <Input
                    label="Discount (%)" type="number" step="1" min="1" max="90"
                    error={errors.discountPercent?.message}
                    {...register("discountPercent", {
                        setValueAs: (value) => (value === "" || value === null ? null : Number(value)),
                    })}
                />
            )}
        </fieldset>
    )
}

export default PriceFields