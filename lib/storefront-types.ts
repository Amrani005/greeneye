export type StorefrontProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  imageUrl: string;
  images: string[];
  details: string[];
  sizes: string[];
  isFeatured: boolean;
  colors: string[];
};

export type StorefrontProductCard = Pick<
  StorefrontProduct,
  "id" | "name" | "category" | "price" | "imageUrl" | "isFeatured" | "colors"
>;

export type ProductQueryResult = {
  products: StorefrontProduct[];
  hasMore: boolean;
  unavailable: boolean;
};

export type CartLine = {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  size: string;
  quantity: number;
  color: string;
};

export const shippingFee = 600;
export const freeShippingFrom = 20000;
