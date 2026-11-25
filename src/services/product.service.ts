import { randomUUID } from "node:crypto";
import { BusinessError } from "../errors/business.error.ts";
import type { NewProduct, Product, ProductUpdate } from "../models/product.ts";
import type { InventoryData, InventoryRepository } from "../repositories/inventory.repository.ts";
import { normalizeText, requiredText, validateProduct } from "../validators/product.validator.ts";

export function findProductById(data: InventoryData, id: string): Product {
  const product = data.products.find((item) => item.id === id);
  if (!product) {
    throw new BusinessError("NOT_FOUND", "Produto não encontrado.");
  }
  return product;
}

export class ProductService {
  private readonly repository: InventoryRepository;
  private readonly createId: () => string;

  constructor(repository: InventoryRepository, createId: () => string = randomUUID) {
    this.repository = repository;
    this.createId = createId;
  }

  create(input: NewProduct): Product {
    const validated = validateProduct(input);
    return this.repository.update((data) => {
      this.validateReferences(data, validated);
      const product = { ...validated, id: this.createId() };
      data.products.push(product);
      return product;
    });
  }

  list(): Product[] {
    return this.repository.read().products;
  }

  search(query: string): Product[] {
    const term = normalizeText(requiredText(query, "O termo de busca"));
    return this.list().filter(({ sku, name }) =>
      normalizeText(sku) === term || normalizeText(name).includes(term)
    );
  }

  update(id: string, changes: ProductUpdate): Product {
    return this.repository.update((data) => {
      const current = findProductById(data, id);
      const updated = validateProduct({
        ...current,
        ...changes,
        quantity: current.quantity,
      });
      this.validateReferences(data, updated, id);
      Object.assign(current, updated);
      return current;
    });
  }

  delete(id: string): void {
    this.repository.update((data) => {
      const product = findProductById(data, id);
      if (product.quantity > 0 || data.movements.some((movement) => movement.productId === id)) {
        throw new BusinessError("PRODUCT_IN_USE", "O produto possui estoque ou histórico de movimentações.");
      }
      data.products.splice(data.products.indexOf(product), 1);
    });
  }

  private validateReferences(data: InventoryData, product: NewProduct, id?: string): void {
    if (data.products.some((item) => item.id !== id && normalizeText(item.sku) === normalizeText(product.sku))) {
      throw new BusinessError("DUPLICATE_SKU", "Já existe um produto com esse SKU.");
    }
    if (!data.categories.some((category) => category.id === product.categoryId)) {
      throw new BusinessError("NOT_FOUND", "Categoria não encontrada.");
    }
  }
}
