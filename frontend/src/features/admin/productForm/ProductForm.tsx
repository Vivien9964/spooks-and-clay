import { useForm, FormProvider } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import Input from "@/components/ui/Input"
import Button from "@/components/ui/Button"
import { buttonClasses } from "@/components/ui/buttonStyles"
import BasicsFields from "@/features/admin/productForm/BasicsFields"
import PriceFields from "@/features/admin/productForm/PriceFields"
import MaterialsFields from "@/features/admin/productForm/MaterialsFields"
import ImageFields from "@/features/admin/productForm/ImageFields"
import { fieldsetClasses, legendClasses, checkboxLabelClasses, checkboxClasses } from "@/features/admin/productForm/formStyles"
import {
    productSchema,
    emptyProductForm,
    toFormValues,
    formToRequest,
    toFormField,
    type ProductFormValues,
} from "@/features/admin/productForm/productSchema"
import { createProduct, updateProduct } from "@/services/adminProducts"
import { uploadImage } from "@/services/uploads"
import { ApiError } from "@/services/http"
import type { Product } from "@/types/product"


type ProductFormProps = {
    product?: Product
}

function ProductForm({ product }: ProductFormProps) {
    const navigate = useNavigate()
    const isEdit = product !== undefined

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: product ? toFormValues(product) : emptyProductForm,
    })
    const { register, handleSubmit, setValue, getValues, setError, formState: { errors, isSubmitting } } = form


    // Each finished upload is saved into the form right away,
    // so a failed save followed by a retry doesn't upload the same photo twice
    async function uploadNewPhotos(images: ProductFormValues["images"]) {
        await Promise.all(images.map(async (image, index) => {
            if (!image.file) return

            const src = await uploadImage(image.file)
            URL.revokeObjectURL(image.src)
            setValue(`images.${index}`, { src, alt: image.alt })
        }))

        return getValues("images")
    }

    function showSaveError(error: unknown) {
        if (error instanceof ApiError && error.status === 400) {
            const entries = Object.entries(error.fieldErrors)
            entries.forEach(([field, messages]) => setError(toFormField(field), { message: messages[0] }))

            if (entries.length === 0) {
                setError("root.server", { message: "Some details aren't valid. Please check the form." })
            }
            return
        }

        if (error instanceof ApiError && error.status === 409) {
            setError("slug", { message: "Another product already uses this link" })
            return
        }

        setError("root.server", { message: "Couldn't save the product. Please try again." })
    }


    async function onSubmit(values: ProductFormValues) {
        try {
            const images = await uploadNewPhotos(values.images)
            const request = formToRequest({ ...values, images })

            if (product) {
                await updateProduct(product.id, request)
            } else {
                await createProduct(request)
            }

            toast.success(`"${values.name}" saved`)
            navigate("/admin/products")
        } catch (error) {
            showSaveError(error)
        }
    }


    return (
        <FormProvider {...form}>
            <form
                noValidate
                onSubmit={handleSubmit(onSubmit)}
                className="bg-cream-50 rounded-[2rem] shadow-soft p-6 sm:p-8 flex flex-col gap-8"
            >
                <BasicsFields isEdit={isEdit} />
                <PriceFields />

                {/* Size */}
                <fieldset className={fieldsetClasses}>
                    <legend className={legendClasses}>Size</legend>
                    <div className="grid sm:grid-cols-3 gap-4">
                        <Input
                            label="Height (cm)" type="number" step="0.1" min="0" inputMode="decimal"
                            error={errors.heightCm?.message}
                            {...register("heightCm", { valueAsNumber: true })}
                        />
                        <Input
                            label="Width (cm)" type="number" step="0.1" min="0" inputMode="decimal"
                            error={errors.widthCm?.message}
                            {...register("widthCm", { valueAsNumber: true })}
                        />
                        <Input
                            label="Weight (g)" type="number" step="1" min="0"
                            error={errors.weightG?.message}
                            {...register("weightG", { valueAsNumber: true })}
                        />
                    </div>
                </fieldset>

                <MaterialsFields />
                <ImageFields />

                {/* Visibility */}
                <fieldset className="flex flex-col gap-3">
                    <legend className={legendClasses}>Visibility</legend>
                    <label className={checkboxLabelClasses}>
                        <input type="checkbox" className={checkboxClasses} {...register("active")} />
                        Visible in shop
                    </label>
                    <label className={checkboxLabelClasses}>
                        <input type="checkbox" className={checkboxClasses} {...register("featured")} />
                        Featured on the home page
                    </label>
                </fieldset>

                {/* Submit */}
                <div className="flex flex-col gap-3">
                    {errors.root?.server && (
                        <p role="alert" className="rounded-2xl bg-cream-200 px-4 py-3 font-body text-sm text-berry-700">
                            {errors.root.server.message}
                        </p>
                    )}
                    <div className="flex flex-wrap gap-3">
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Saving..." : isEdit ? "Save changes" : "Create product"}
                        </Button>
                        <Link to="/admin/products" className={buttonClasses("ghost")}>Cancel</Link>
                    </div>
                </div>
            </form>
        </FormProvider>
    )
}

export default ProductForm