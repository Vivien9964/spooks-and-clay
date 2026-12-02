import type { ChangeEvent } from "react"
import { useFieldArray, useFormContext } from "react-hook-form"
import { ArrowUp, ArrowDown, X } from "lucide-react"

import Input from "@/components/ui/Input"
import Button from "@/components/ui/Button"
import { imageUrl, IMAGE_SIZES } from "@/utils/images"
import type { ProductFormValues } from "@/features/admin/productForm/productSchema"
import { fieldsetClasses, legendClasses, fieldLabelClasses, errorClasses, hintClasses } from "@/features/admin/productForm/formStyles"


function ImageFields() {
    const { register, control, formState: { errors } } = useFormContext<ProductFormValues>()
    const { fields, append, remove, move } = useFieldArray({ control, name: "images" })

    const listError = errors.images?.root?.message ?? errors.images?.message


    // Photos stay in the browser until Save, so an abandoned form uploads nothing
    function handleFiles(event: ChangeEvent<HTMLInputElement>) {
        const files = Array.from(event.target.files ?? [])
        event.target.value = ""

        append(files.map((file) => ({ src: URL.createObjectURL(file), alt: "", file })))
    }

    function handleRemove(index: number) {
        const { src } = fields[index]
        if (src.startsWith("blob:")) URL.revokeObjectURL(src)

        remove(index)
    }


    return (
        <fieldset className={fieldsetClasses}>
            <legend className={legendClasses}>Photos</legend>
            <p className="font-body text-sm text-bark-700 -mt-2">
                The first photo is the cover. New photos upload when you save.
            </p>

            {fields.length > 0 && (
                <ul className="flex flex-col gap-3">
                    {fields.map((field, index) => (
                        <li key={field.id} className="flex items-start gap-3">
                            <img
                                src={imageUrl(field.src, IMAGE_SIZES.thumb)}
                                alt=""
                                className="w-20 h-20 shrink-0 rounded-lg object-cover"
                            />
                            <div className="flex-1">
                                <Input
                                    label={`Photo ${index + 1} description`}
                                    error={errors.images?.[index]?.alt?.message}
                                    {...register(`images.${index}.alt`)}
                                />
                                {field.file && <p className={hintClasses}>Not uploaded yet</p>}
                            </div>
                            <div className="flex gap-1">
                                <Button
                                    type="button" variant="ghost" size="sm"
                                    disabled={index === 0}
                                    onClick={() => move(index, index - 1)}
                                    aria-label={`Move photo ${index + 1} up`}
                                >
                                    <ArrowUp size={16} aria-hidden="true" />
                                </Button>
                                <Button
                                    type="button" variant="ghost" size="sm"
                                    disabled={index === fields.length - 1}
                                    onClick={() => move(index, index + 1)}
                                    aria-label={`Move photo ${index + 1} down`}
                                >
                                    <ArrowDown size={16} aria-hidden="true" />
                                </Button>
                                <Button
                                    type="button" variant="ghost" size="sm"
                                    onClick={() => handleRemove(index)}
                                    aria-label={`Remove photo ${index + 1}`}
                                >
                                    <X size={16} aria-hidden="true" />
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <label className={fieldLabelClasses}>
                Add photos
                <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/heic,.heic"
                    onChange={handleFiles}
                    className="font-body text-sm text-bark-900 file:mr-3 file:rounded-full file:border-0 file:bg-cream-200 file:px-4 file:py-2 file:text-bark-900 hover:file:bg-cream-300"
                />
            </label>

            {listError && <p className={errorClasses}>{listError}</p>}
        </fieldset>
    )
}

export default ImageFields