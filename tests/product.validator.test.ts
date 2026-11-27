import { describe, it, expect, beforeEach } from "vitest";

import {
  requiredText,
  normalizeText,
  isValidPrice,
  validateProduct
} from "../src/validators/product.validator.ts";

import type { NewProduct } from "../src/models/product.ts";

describe("ProductValidator", () => {

  let product: NewProduct;

  beforeEach(() => {
    product = {
      sku: "TEC001",
      name: "Teclado",
      description: "Teclado USB",
      categoryId: "C01",
      unitPrice: 100,
      quantity: 10,
      minimumQuantity: 3
    };
  });

  describe("requiredText", () => {

    it("CT083 - Deve aceitar texto válido", () => {
      expect(requiredText("Teclado", "Nome"))
        .toBe("Teclado");
    });

    it("CT084 - Deve remover espaços externos", () => {
      expect(requiredText(" Teclado ", "Nome"))
        .toBe("Teclado");
    });

    it("CT085 - Deve rejeitar texto vazio", () => {
      expect(() => requiredText("", "Nome"))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

    it("CT086 - Deve rejeitar texto contendo apenas espaços", () => {
      expect(() => requiredText("   ", "Nome"))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

  });

  describe("normalizeText", () => {

    it("CT087 - Deve normalizar o texto", () => {
      expect(normalizeText(" INFORMÁTICA "))
        .toBe("informática");
    });

  });

  describe("isValidPrice", () => {

    it("CT088 - Deve aceitar preço positivo", () => {
      expect(isValidPrice(100.50)).toBe(true);
    });

    it("CT089 - Deve aceitar preço igual a zero", () => {
      expect(isValidPrice(0)).toBe(true);
    });

    it("CT090 - Deve rejeitar preço negativo", () => {
      expect(isValidPrice(-0.01)).toBe(false);
    });

    it("CT091 - Deve rejeitar NaN", () => {
      expect(isValidPrice(NaN)).toBe(false);
    });

    it("CT092 - Deve rejeitar Infinity", () => {
      expect(isValidPrice(Infinity)).toBe(false);
    });

    it("CT093 - Deve rejeitar preço do tipo string", () => {
      expect(isValidPrice("100")).toBe(false);
    });

  });

  describe("validateProduct", () => {

    it("CT107 - Deve aceitar produto com dados válidos", () => {
      expect(validateProduct(product)).toEqual(product);
    });

    it("CT108 - Deve rejeitar SKU vazio", () => {
      expect(() => validateProduct({
        ...product,
        sku: ""
      })).toThrowError(expect.objectContaining({
        code: "INVALID_INPUT"
      }));
    });

    it("CT109 - Deve rejeitar nome vazio", () => {
      expect(() => validateProduct({
        ...product,
        name: ""
      })).toThrowError(expect.objectContaining({
        code: "INVALID_INPUT"
      }));
    });

    it("CT110 - Deve rejeitar identificador de categoria vazio", () => {
      expect(() => validateProduct({
        ...product,
        categoryId: ""
      })).toThrowError(expect.objectContaining({
        code: "INVALID_INPUT"
      }));
    });

    it("CT111 - Deve rejeitar produto com preço negativo", () => {
      expect(() => validateProduct({
        ...product,
        unitPrice: -1
      })).toThrowError(expect.objectContaining({
        code: "INVALID_INPUT"
      }));
    });

    it("CT112 - Deve rejeitar quantidade mínima negativa", () => {
      expect(() => validateProduct({
        ...product,
        minimumQuantity: -1
      })).toThrowError(expect.objectContaining({
        code: "INVALID_INPUT"
      }));
    });

    it("CT113 - Deve aceitar descrição vazia", () => {
      const result = validateProduct({
        ...product,
        description: ""
      });

      expect(result).toEqual({
        ...product,
        description: ""
      });
    });

  });

});