import type { Category } from "../models/category.ts";
import type { Product } from "../models/product.ts";
import type { Movement } from "../models/movement.ts";
import { isValidQuantity } from "../validators/inventory.validator.ts";
import { isValidPrice, normalizeText } from "../validators/product.validator.ts";
import type { InventoryData } from "./inventory.repository.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isCategory(value: unknown): value is Category {
  return isRecord(value) && isNonEmptyText(value.id) && isNonEmptyText(value.name);
}

function isProduct(value: unknown): value is Product {
  return isRecord(value) && isNonEmptyText(value.id) && isNonEmptyText(value.sku)
    && isNonEmptyText(value.name) && typeof value.description === "string"
    && isNonEmptyText(value.categoryId) && isValidPrice(value.unitPrice)
    && isValidQuantity(value.quantity) && isValidQuantity(value.minimumQuantity);
}

function isMovement(value: unknown): value is Movement {
  return isRecord(value) && isNonEmptyText(value.productId)
    && (value.type === "entrada" || value.type === "saida")
    && isValidQuantity(value.quantity) && value.quantity > 0
    && typeof value.date === "string" && Number.isFinite(Date.parse(value.date));
}

function hasConsistentBalances(products: Product[], movements: Movement[]): boolean {
  const balances = new Map(products.map(({ id, quantity }) => [id, quantity]));
  // Desfaz cada movimentação para verificar se todos os saldos anteriores são possíveis.
  for (let index = movements.length - 1; index >= 0; index--) {
    const { productId, type, quantity } = movements[index];
    const balance = balances.get(productId);
    if (balance === undefined) {
      return false;
    }
    const previous = type === "entrada" ? balance - quantity : balance + quantity;
    if (!isValidQuantity(previous)) {
      return false;
    }
    balances.set(productId, previous);
  }
  return true;
}

export function isInventoryData(value: unknown): value is InventoryData {
  if (!isRecord(value) || !Array.isArray(value.categories) || !value.categories.every(isCategory)
    || !Array.isArray(value.products) || !value.products.every(isProduct)
    || !Array.isArray(value.movements) || !value.movements.every(isMovement)) {
    return false;
  }

  const { categories, products, movements } = value;
  const categoryIds = new Set(categories.map(({ id }) => id));
  return categoryIds.size === categories.length
    && new Set(categories.map(({ name }) => normalizeText(name))).size === categories.length
    && new Set(products.map(({ id }) => id)).size === products.length
    && new Set(products.map(({ sku }) => normalizeText(sku))).size === products.length
    && products.every(({ categoryId }) => categoryIds.has(categoryId))
    && hasConsistentBalances(products, movements);
}
