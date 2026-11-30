import { useFormContext } from "react-hook-form"

import Input from "@/components/ui/Input"
import { categoryLabels } from "@/data/categories"
import { slugify } from "@/utils/slug"
import type { ProductFormValues } from "@/features/admin/productForm/productSchema"
import { fieldsetClasses, legendClasses, fieldLabelClasses, textFieldClasses, errorClasses, hintClasses } from "@/features/admin/productForm/formStyles"


type BasicsFieldsProps = {
    isEdit: boolean
}

function BasicsFields({ isEdit }: BasicsFieldsProps) {
    const { register, setValue, formState: { errors, dirtyFields } } = useFormContext<ProductFormValues>()

    // On create the slug follows the name, until the admin edits the slug by hand
    const nameField = register("name", {
        onChange: (event) => {
            if (!isEdit && !dirtyFields.slug) setValue("slug", slugify(event.target.value))
        },
    })

    return (
        <fieldset className={fieldsetClasses}>
            <legend className={legendClasses}>Basics</legend>

            <Input label="Name" error={errors.name?.message} {...nameField} />

            <div>
                <Input label="Link (slug)" readOnly={isEdit} error={errors.slug?.message} {...register("slug")} />
                <p className={hintClasses}>
                    {isEdit
                        ? "The link stays the same after creation, so shared links keep working."
                        : "Filled in from the name. It can't be changed later."}
                </p>
            </div>

            <label className={fieldLabelClasses}>
                Category
                <select className={textFieldClasses} {...register("category")}>
                    {Object.entries(categoryLabels).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
            </label>

            <label className={fieldLabelClasses}>
                Short description
                <textarea rows={2} className={textFieldClasses} aria-invalid={errors.shortDesc ? true : undefined} {...register("shortDesc")} />
                {errors.shortDesc && <span className={errorClasses}>{errors.shortDesc.message}</span>}
            </label>

            <label className={fieldLabelClasses}>
                Story (long description)
                <textarea rows={6} className={textFieldClasses} aria-invalid={errors.longDesc ? true : undefined} {...register("longDesc")} />
                {errors.longDesc && <span className={errorClasses}>{errors.longDesc.message}</span>}
            </label>
        </fieldset>
    )
}

export default BasicsFields