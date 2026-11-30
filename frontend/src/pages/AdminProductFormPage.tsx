import { Link, useParams } from "react-router-dom"
import { ChevronLeft } from "lucide-react"

import Button from "@/components/ui/Button"
import { buttonClasses } from "@/components/ui/buttonStyles"
import ProductForm from "@/features/admin/productForm/ProductForm"
import { useAdminProduct } from "@/hooks/useAdminProduct"


function AdminProductFormPage() {
    const { id } = useParams()
    const productId = id === undefined ? null : Number(id)
    const { product, loadingStatus, refetch } = useAdminProduct(productId)

    const isNew = productId === null

    return (
        <section className="max-w-3xl">
            <Link to="/admin/products" className={buttonClasses("ghost", "-ml-3", "sm")}>
                <ChevronLeft size={16} aria-hidden="true" />
                Back to products
            </Link>

            <h1 className="font-heading font-semibold text-2xl text-bark-900 mt-4 mb-6">
                {isNew ? "New product" : product ? `Edit "${product.name}"` : "Edit product"}
            </h1>

            {isNew && <ProductForm />}

            {!isNew && loadingStatus === "loading" && !product && (
                <p role="status" className="text-bark-700">Loading product...</p>
            )}

            {loadingStatus === "error" && (
                <div role="alert" className="flex flex-wrap items-center gap-3 text-bark-700">
                    <p>Couldn't load this product.</p>
                    <Button variant="secondary" size="sm" onClick={refetch}>Try again</Button>
                </div>
            )}

            {!isNew && product && <ProductForm key={product.id} product={product} />}
        </section>
    )
}

export default AdminProductFormPage