import { describe, it, expect, beforeEach } from "vitest";
import { ProductService } from "../src/services/product.service.ts";
import { InventoryService } from "../src/services/inventory.service.ts";
import type { NewProduct } from "../src/models/product.ts";
import { MemoryRepository } from "./helpers/memory.repository.ts";
import { createInventoryData } from "./helpers/fixtures.ts";

describe("ProductService", () => {

  let repository: MemoryRepository;
  let service: ProductService;
  let newProduct: NewProduct;

  beforeEach(() => {
    repository = new MemoryRepository(createInventoryData());
    service = new ProductService(repository, () => "P04");

    newProduct = {
      sku: "MON001",
      name: "Monitor",
      description: "Monitor Full HD",
      categoryId: "C01",
      unitPrice: 800,
      quantity: 5,
      minimumQuantity: 2
    };
  });

  describe("create", () => {

    it("CT001 - Deve cadastrar um produto válido", () => {
      const result = service.create(newProduct);

      expect(result).toEqual({
        ...newProduct,
        id: "P04"
      });

      expect(service.list()).toHaveLength(4);
      expect(repository.read().products).toContainEqual(result);
    });

    it("CT002 - Deve rejeitar SKU duplicado", () => {
      expect(() => service.create({
        ...newProduct,
        sku: "TEC001"
      })).toThrowError(expect.objectContaining({
        code: "DUPLICATE_SKU"
      }));
    });

    it("CT003 - Deve identificar SKU duplicado após normalização", () => {
      expect(() => service.create({
        ...newProduct,
        sku: " tec001 "
      })).toThrowError(expect.objectContaining({
        code: "DUPLICATE_SKU"
      }));
    });

    it("CT004 - Deve rejeitar produto com nome vazio", () => {
      expect(() => service.create({
        ...newProduct,
        name: ""
      })).toThrowError(expect.objectContaining({
        code: "INVALID_INPUT"
      }));
    });

    it("CT005 - Deve rejeitar categoria inexistente", () => {
      expect(() => service.create({
        ...newProduct,
        categoryId: "C99"
      })).toThrowError(expect.objectContaining({
        code: "NOT_FOUND"
      }));
    });

    it("CT006 - Deve rejeitar preço negativo", () => {
      expect(() => service.create({
        ...newProduct,
        unitPrice: -1
      })).toThrowError(expect.objectContaining({
        code: "INVALID_INPUT"
      }));
    });

    it("CT007 - Deve aceitar preço igual a zero", () => {
      const result = service.create({
        ...newProduct,
        unitPrice: 0
      });

      expect(result.unitPrice).toBe(0);
      expect(service.list()).toHaveLength(4);
    });

    it("CT008 - Deve rejeitar quantidade negativa", () => {
      expect(() => service.create({
        ...newProduct,
        quantity: -1
      })).toThrowError(expect.objectContaining({
        code: "INVALID_INPUT"
      }));
    });

    it("CT009 - Deve rejeitar quantidade fracionada", () => {
      expect(() => service.create({
        ...newProduct,
        quantity: 1.5
      })).toThrowError(expect.objectContaining({
        code: "INVALID_INPUT"
      }));
    });

    it("CT010 - Deve aceitar quantidade igual a zero", () => {
      const result = service.create({
        ...newProduct,
        quantity: 0
      });

      expect(result.quantity).toBe(0);
      expect(service.list()).toHaveLength(4);
    });

  });

  describe("list", () => {

    it("CT011 - Deve listar os produtos cadastrados", () => {
      expect(service.list())
        .toEqual(createInventoryData().products);
    });

    it("CT012 - Deve retornar lista vazia", () => {
      const emptyRepository = new MemoryRepository();
      const emptyService = new ProductService(emptyRepository);

      expect(emptyService.list()).toEqual([]);
    });

  });

  describe("search", () => {

    it("CT013 - Deve pesquisar produto pelo SKU", () => {
      expect(service.search("TEC001")).toEqual([
        createInventoryData().products[0]
      ]);
    });

    it("CT014 - Deve pesquisar produto pelo nome parcial", () => {
      expect(service.search("tecla")).toEqual([
        createInventoryData().products[0]
      ]);
    });

    it("CT015 - Deve normalizar o termo de pesquisa", () => {
      expect(service.search(" MOUSE ")).toEqual([
        createInventoryData().products[1]
      ]);
    });

    it("CT016 - Deve retornar lista vazia para produto inexistente", () => {
      expect(service.search("Inexistente")).toEqual([]);
    });

    it("CT017 - Deve rejeitar termo de pesquisa vazio", () => {
      expect(() => service.search(""))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

  });

  describe("update", () => {

    it("CT018 - Deve atualizar o preço do produto", () => {
      const result = service.update("P01", {
        unitPrice: 120
      });

      expect(result.unitPrice).toBe(120);
      expect(service.search("TEC001")[0].unitPrice).toBe(120);
    });

    it("CT019 - Deve rejeitar atualização de produto inexistente", () => {
      expect(() => service.update("P99", {
        unitPrice: 120
      })).toThrowError(expect.objectContaining({
        code: "NOT_FOUND"
      }));
    });

    it("CT020 - Deve rejeitar atualização com SKU duplicado", () => {
      expect(() => service.update("P01", {
        sku: "MOU001"
      })).toThrowError(expect.objectContaining({
        code: "DUPLICATE_SKU"
      }));
    });

    it("CT021 - Deve permitir manter o SKU atual", () => {
      const result = service.update("P01", {
        sku: "TEC001"
      });

      expect(result.sku).toBe("TEC001");
    });

    it("CT022 - Deve rejeitar categoria inexistente na atualização", () => {
      expect(() => service.update("P01", {
        categoryId: "C99"
      })).toThrowError(expect.objectContaining({
        code: "NOT_FOUND"
      }));
    });

    it("CT023 - Deve rejeitar preço negativo na atualização", () => {
      expect(() => service.update("P01", {
        unitPrice: -10
      })).toThrowError(expect.objectContaining({
        code: "INVALID_INPUT"
      }));
    });

    it("CT024 - Deve impedir alteração direta da quantidade", () => {
      const changes = {
        name: "Teclado",
        quantity: 20
      };

      const result = service.update("P01", changes);

      expect(result.quantity).toBe(10);
      expect(service.search("TEC001")[0].quantity).toBe(10);
    });

  });

  describe("delete", () => {

    it("CT025 - Deve excluir produto sem estoque e sem histórico", () => {
      service.delete("P03");

      expect(service.list()).toHaveLength(2);
      expect(service.search("CAB001")).toEqual([]);
    });

    it("CT026 - Deve impedir exclusão de produto com estoque", () => {
      expect(() => service.delete("P01"))
        .toThrowError(expect.objectContaining({
          code: "PRODUCT_IN_USE"
        }));

      expect(service.list()).toHaveLength(3);
    });

    it("CT027 - Deve impedir exclusão de produto com histórico", () => {
      const inventoryService = new InventoryService(repository);

      inventoryService.receive("P03", 1);
      inventoryService.withdraw("P03", 1);

      expect(inventoryService.balance("P03")[0].quantity).toBe(0);
      expect(inventoryService.history("P03")).toHaveLength(2);

      expect(() => service.delete("P03"))
        .toThrowError(expect.objectContaining({
          code: "PRODUCT_IN_USE"
        }));

      expect(service.list()).toHaveLength(3);
    });

    it("CT028 - Deve rejeitar exclusão de produto inexistente", () => {
      expect(() => service.delete("P99"))
        .toThrowError(expect.objectContaining({
          code: "NOT_FOUND"
        }));
    });

  });

});