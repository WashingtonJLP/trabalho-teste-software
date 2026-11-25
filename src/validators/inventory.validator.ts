import { BusinessError } from "../errors/business.error.ts";

export function isValidQuantity(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function validateQuantity(value: number, label: string): void {
  if (!isValidQuantity(value)) {
    throw new BusinessError("INVALID_INPUT", `${label} deve ser um inteiro não negativo dentro do limite seguro.`);
  }
}

export function validateMovementQuantity(value: number): void {
  if (!isValidQuantity(value) || value === 0) {
    throw new BusinessError("INVALID_INPUT", "A quantidade da movimentação deve ser um inteiro positivo dentro do limite seguro.");
  }
}
