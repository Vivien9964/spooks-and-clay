import { z } from "zod"
import type { DefaultValues, FieldPath } from "react-hook-form"
import type { Product } from "@/types/product"
import type { CreateProductRequestDto } from "@/types/api"


const requiredNumber = (message: string) => z.number({ error: message })

export const productSchema = z.object({
    name: z.string().trim().min(1, "Name is required").max(255),
    slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single dashes"),
    category: z.enum(["autumnScenes", "halloweenScenes", "collections"]),
    shortDesc: z.string().trim().max(500, "Keep it under 500 characters"),
    longDesc: z.string().trim().max(4000, "Keep it under 4000 characters"),
    price: requiredNumber("Price is required").positive("Price must be more than 0"),
    stockCount: requiredNumber("Stock is required").int("Use a whole number").min(0, "Stock can't be negative"),
    onSale: z.boolean(),
    discountPercent: z.number().nullable(),
    heightCm: requiredNumber("Height is required").min(0.1, "Too small").max(999.9, "Too big"),
    widthCm: requiredNumber("Width is required").min(0.1, "Too small").max(999.9, "Too big"),
    weightG: requiredNumber("Weight is required").int("Use whole grams").positive("Must be more than 0"),
    materials: z
        .array(z.object({ value: z.string().trim().min(1, "Write a material or remove this line").max(100) }))
        .min(1, "Add at least one material"),
    images: z
        .array(z.object({ src: z.string().min(1), alt: z.string().trim().min(1, "Describe the photo for screen readers"), file: z.instanceof(File).optional(), }))
        .min(1, "Add at least one photo"),
    featured: z.boolean(),
    active: z.boolean(),
}).refine(
    (values) => !values.onSale || (
        values.discountPercent !== null &&
        Number.isInteger(values.discountPercent) &&
        values.discountPercent >= 1 &&
        values.discountPercent <= 90
    ),
    { message: "Use a whole number from 1 to 90", path: ["discountPercent"] },
)

export type ProductFormValues = z.infer<typeof productSchema>


// New products are initially hidden with stock 1
// Numbers are left out on purpose, so the inputs start empty
export const emptyProductForm: DefaultValues<ProductFormValues> = {
    name: "",
    slug: "",
    category: "autumnScenes",
    shortDesc: "",
    longDesc: "",
    stockCount: 1,
    onSale: false,
    discountPercent: null,
    materials: [{ value: "" }],
    images: [],
    featured: false,
    active: false,
}


// Product to form values  - UI to form
export function toFormValues(product: Product): DefaultValues<ProductFormValues> {
    return {
        name: product.name,
        slug: product.slug,
        category: product.category,
        shortDesc: product.shortDesc,
        longDesc: product.longDesc,
        price: product.basePrice,
        stockCount: product.stockCount,
        onSale: product.isOnSale,
        discountPercent: product.isOnSale ? product.discountPercent : null,
        heightCm: product.heightCm ?? undefined,
        widthCm: product.widthCm ?? undefined,
        weightG: product.weightG ?? undefined,
        materials: product.materials.length > 0
            ? product.materials.map((value) => ({ value }))
            : [{ value: "" }],
        images: product.images,
        featured: product.isFeatured ?? false,
        active: product.isActive,
    }
}


// Form values to what the server expects - form to request
export function formToRequest(values: ProductFormValues): CreateProductRequestDto {
    return {
        name: values.name,
        slug: values.slug,
        shortDesc: values.shortDesc,
        longDesc: values.longDesc,
        price: values.price,
        onSale: values.onSale,
        discountPercent: values.onSale ? values.discountPercent : null,
        stockCount: values.stockCount,
        category: values.category,
        images: values.images.map(({ src, alt}) => ({ src, alt })),
        featured: values.featured,
        active: values.active,
        heightCm: values.heightCm,
        widthCm: values.widthCm,
        weightG: values.weightG,
        materials: values.materials.map((material) => material.value),
    }

}

// Translate server field names into form field names to make sure errors appear under the right input
export function toFormField(serverField: string): FieldPath<ProductFormValues> {
    if (serverField === "discountSetWhenOnSale") return "discountPercent"

    const path = serverField.replace(/\[(\d+)\]/g, ".$1")

    return (path.startsWith("materials.") ? `${path}.value` : path) as FieldPath<ProductFormValues>
}