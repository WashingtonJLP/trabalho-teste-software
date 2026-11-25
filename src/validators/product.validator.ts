import { BusinessError } from "../errors/business.error.ts";
import type { NewProduct } from "../models/product.ts";
import { validateQuantity } from "./inventory.validator.ts";

export function requiredText(value: string, label: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new BusinessError("INVALID_INPUT", `${label} é obrigatório.`);
  }
  return trimmed;
}

export function normalizeText(value: string): string {
  return value.trim().toLocaleLowerCase("pt-BR");
}

export function isValidPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function validateProduct(input: NewProduct): NewProduct {
  const sku = requiredText(input.sku, "O SKU");
  const name = requiredText(input.name, "O nome do produto");
  const categoryId = requiredText(input.categoryId, "O identificador da categoria");
  if (!isValidPrice(input.unitPrice)) {
    throw new BusinessError("INVALID_INPUT", "O preço deve ser um número finito e não negativo.");
  }
  validateQuantity(input.quantity, "A quantidade em estoque");
  validateQuantity(input.minimumQuantity, "A quantidade mínima");
  return {
    sku, name, categoryId,
    description: input.description.trim(),
    unitPrice: input.unitPrice,
    quantity: input.quantity,
    minimumQuantity: input.minimumQuantity,
  };
}
