import { describe, it, expect } from "vitest";

import {
  isValidQuantity,
  validateQuantity,
  validateMovementQuantity
} from "../src/validators/inventory.validator.ts";

describe("InventoryValidator", () => {

  describe("isValidQuantity", () => {

    it("CT094 - Deve aceitar quantidade igual a zero", () => {
      expect(isValidQuantity(0)).toBe(true);
    });

    it("CT095 - Deve aceitar quantidade inteira positiva", () => {
      expect(isValidQuantity(1)).toBe(true);
    });

    it("CT096 - Deve rejeitar quantidade negativa", () => {
      expect(isValidQuantity(-1)).toBe(false);
    });

    it("CT097 - Deve rejeitar quantidade fracionada", () => {
      expect(isValidQuantity(1.5)).toBe(false);
    });

    it("CT098 - Deve aceitar o maior inteiro seguro", () => {
      expect(isValidQuantity(Number.MAX_SAFE_INTEGER))
        .toBe(true);
    });

    it("CT099 - Deve rejeitar valor acima do limite seguro", () => {
      expect(isValidQuantity(Number.MAX_SAFE_INTEGER + 1))
        .toBe(false);
    });

    it("CT100 - Deve rejeitar quantidade do tipo string", () => {
      expect(isValidQuantity("10")).toBe(false);
    });

  });

  describe("validateQuantity", () => {

    it("CT101 - Deve aceitar quantidade válida", () => {
      expect(() => validateQuantity(10, "Quantidade"))
        .not.toThrow();
    });

    it("CT102 - Deve rejeitar quantidade negativa", () => {
      expect(() => validateQuantity(-1, "Quantidade"))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

  });

  describe("validateMovementQuantity", () => {

    it("CT103 - Deve aceitar movimentação de uma unidade", () => {
      expect(() => validateMovementQuantity(1))
        .not.toThrow();
    });

    it("CT104 - Deve rejeitar movimentação de zero unidades", () => {
      expect(() => validateMovementQuantity(0))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

    it("CT105 - Deve rejeitar movimentação negativa", () => {
      expect(() => validateMovementQuantity(-1))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

    it("CT106 - Deve rejeitar movimentação fracionada", () => {
      expect(() => validateMovementQuantity(1.5))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

  });

});