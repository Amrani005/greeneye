import { NextResponse } from "next/server";
import { getStorefrontProducts, MAX_PRODUCT_OFFSET } from "@/lib/storefront-products";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const category = url.searchParams.get("category") ?? "";
  const offset = Number(url.searchParams.get("offset") ?? 0);

  if (
    !Number.isSafeInteger(offset) ||
    offset < 0 ||
    offset > MAX_PRODUCT_OFFSET ||
    category.length > 50
  ) {
    return NextResponse.json({ error: "Les paramètres de recherche sont invalides." }, { status: 400 });
  }

  const result = await getStorefrontProducts({ category, offset, limit: 8 });
  return NextResponse.json(result, { status: result.unavailable ? 503 : 200 });
}
