import { saleRequestProductSchema } from "@/features/dashboard/features/products/schemas/product.schema.js";
import {
  readProductImage,
  validImage,
} from "@/features/dashboard/features/products/utils/product-rules";

export async function validateSaleListing(
  { values, files = [], retained = [] },
  previousListing,
) {
  const parsed = saleRequestProductSchema.safeParse(values);
  if (!parsed.success) throw Error("تحقّق من بيانات المنتج.");
  if (
    !files.every(validImage) ||
    !retained.every((image) => previousListing?.images?.includes(image)) ||
    files.length + retained.length < 1 ||
    files.length + retained.length > 5
  ) {
    throw Error("أضف من صورة واحدة إلى خمس صور صالحة.");
  }
  return {
    ...parsed.data,
    images: [...retained, ...(await Promise.all(files.map(readProductImage)))],
  };
}

export const validPoints = (value) => Number.isSafeInteger(value) && value > 0;
