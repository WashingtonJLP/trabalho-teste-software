import { describe, it, expect, beforeEach } from "vitest";

import { isInventoryData } from "../src/repositories/inventory-data.validator.ts";
import type { InventoryData } from "../src/repositories/inventory.repository.ts";
import { createInventoryData } from "./helpers/fixtures.ts";

describe("InventoryDataValidator", () => {

  let data: InventoryData;

  beforeEach(() => {
    data = createInventoryData();
  });

  describe("Validação da estrutura", () => {

    it("CT126 - Deve aceitar estrutura de estoque válida", () => {
      expect(isInventoryData(data)).toBe(true);
    });

    it("CT127 - Deve aceitar estrutura de estoque vazia", () => {
      expect(isInventoryData({
        products: [],
        categories: [],
        movements: []
      })).toBe(true);
    });

    it("CT128 - Deve rejeitar objeto nulo", () => {
      expect(isInventoryData(null)).toBe(false);
    });

    it("CT129 - Deve rejeitar estrutura sem lista de produtos", () => {
      expect(isInventoryData({
        categories: [],
        movements: []
      })).toBe(false);
    });

  });

  describe("Validação das categorias", () => {

    it("CT130 - Deve rejeitar categoria com nome vazio", () => {
      data.categories[0].name = "";

      expect(isInventoryData(data)).toBe(false);
    });

    it("CT131 - Deve rejeitar categorias com IDs duplicados", () => {
      data.categories[1].id = data.categories[0].id;

      expect(isInventoryData(data)).toBe(false);
    });

    it("CT132 - Deve rejeitar categorias com nomes duplicados", () => {
      data.categories[1].name = data.categories[0].name;

      expect(isInventoryData(data)).toBe(false);
    });

  });

  describe("Validação dos produtos", () => {

    it("CT133 - Deve rejeitar produtos com IDs duplicados", () => {
      data.products[1].id = data.products[0].id;

      expect(isInventoryData(data)).toBe(false);
    });

    it("CT134 - Deve rejeitar produtos com SKUs duplicados", () => {
      data.products[1].sku = data.products[0].sku;

      expect(isInventoryData(data)).toBe(false);
    });

    it("CT135 - Deve rejeitar produto associado a categoria inexistente", () => {
      data.products[0].categoryId = "C99";

      expect(isInventoryData(data)).toBe(false);
    });

    it("CT136 - Deve rejeitar produto com preço negativo", () => {
      data.products[0].unitPrice = -1;

      expect(isInventoryData(data)).toBe(false);
    });

    it("CT137 - Deve rejeitar produto com saldo negativo", () => {
      data.products[0].quantity = -1;

      expect(isInventoryData(data)).toBe(false);
    });

  });

  describe("Validação das movimentações", () => {

    it("CT138 - Deve rejeitar movimentação com tipo inválido", () => {
      const invalidData = {
        ...data,
        movements: [
          {
            productId: "P01",
            type: "invalido",
            quantity: 1,
            date: "2026-11-27T12:00:00.000Z"
          }
        ]
      };

      expect(isInventoryData(invalidData)).toBe(false);
    });

    it("CT139 - Deve rejeitar movimentação de zero unidades", () => {
      data.movements.push({
        productId: "P01",
        type: "entrada",
        quantity: 0,
        date: "2026-11-27T12:00:00.000Z"
      });

      expect(isInventoryData(data)).toBe(false);
    });

    it("CT140 - Deve rejeitar movimentação com data inválida", () => {
      data.movements.push({
        productId: "P01",
        type: "entrada",
        quantity: 1,
        date: "data-invalida"
      });

      expect(isInventoryData(data)).toBe(false);
    });

    it("CT141 - Deve rejeitar movimentação de produto inexistente", () => {
      data.movements.push({
        productId: "P99",
        type: "entrada",
        quantity: 1,
        date: "2026-11-27T12:00:00.000Z"
      });

      expect(isInventoryData(data)).toBe(false);
    });

    it("CT142 - Deve rejeitar histórico incompatível com o saldo", () => {
      data.movements.push({
        productId: "P03",
        type: "entrada",
        quantity: 1,
        date: "2026-11-27T12:00:00.000Z"
      });

      expect(isInventoryData(data)).toBe(false);
    });

    it("CT143 - Deve aceitar histórico compatível com o saldo", () => {
      data.movements.push(
        {
          productId: "P01",
          type: "entrada",
          quantity: 1,
          date: "2026-11-27T12:00:00.000Z"
        },
        {
          productId: "P01",
          type: "saida",
          quantity: 1,
          date: "2026-11-27T13:00:00.000Z"
        }
      );

      expect(isInventoryData(data)).toBe(true);
    });

  });

});