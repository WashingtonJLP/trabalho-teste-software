export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  categoryId: string;
  unitPrice: number;
  quantity: number;
  minimumQuantity: number;
}

export type NewProduct = Omit<Product, "id">;
export type ProductUpdate = Partial<Omit<Product, "id" | "quantity">>;
