import type { Category } from "../models/category.ts";
import type { Product } from "../models/product.ts";
import type { Movement } from "../models/movement.ts";

export interface InventoryData {
  products: Product[];
  categories: Category[];
  movements: Movement[];
}

export interface InventoryRepository {
  read(): InventoryData;
  // A alteração deve receber uma cópia e ser gravada apenas se concluir sem erro.
  update<T>(change: (data: InventoryData) => T): T;
}
