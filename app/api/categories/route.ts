import { NextResponse } from "next/server";
import { getStorefrontCategories } from "@/lib/storefront-categories";

export async function GET() {
  const categories = await getStorefrontCategories();
  return NextResponse.json(
    { categories },
    { headers: { "Cache-Control": "no-store" } },
  );
}
