 import AdminProductForm from "@/components/AdminProductForm";
import { getStorefrontCategories } from "@/lib/storefront-categories";

export default async function AddProductPage() {
  const categories = await getStorefrontCategories();
  return <AdminProductForm categories={categories} />;
}
