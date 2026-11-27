import { describe, it, expect, beforeEach } from "vitest";
import { ReportService } from "../src/services/report.service.ts";
import { MemoryRepository } from "./helpers/memory.repository.ts";
import { createInventoryData } from "./helpers/fixtures.ts";

describe("ReportService", () => {

  let repository: MemoryRepository;
  let service: ReportService;

  beforeEach(() => {
    repository = new MemoryRepository(createInventoryData());
    service = new ReportService(repository);
  });

  describe("lowStock", () => {

    it("CT072 - Deve incluir produto com saldo inferior ao mínimo", () => {
      const result = service.lowStock();

      expect(result).toContainEqual(
        createInventoryData().products[2]
      );
    });

    it("CT073 - Deve incluir produto com saldo igual ao mínimo", () => {
      const result = service.lowStock();

      expect(result).toContainEqual(
        createInventoryData().products[1]
      );
    });

    it("CT074 - Deve excluir produto com saldo superior ao mínimo", () => {
      const result = service.lowStock();

      expect(result).not.toContainEqual(
        createInventoryData().products[0]
      );
    });

    it("CT075 - Deve retornar todos os produtos com estoque baixo", () => {
      const result = service.lowStock();
      const products = createInventoryData().products;

      expect(result).toEqual([
        products[1],
        products[2]
      ]);
    });

  });

  describe("outOfStock", () => {

    it("CT076 - Deve retornar produtos sem estoque", () => {
      const result = service.outOfStock();

      expect(result).toEqual([
        createInventoryData().products[2]
      ]);
    });

    it("CT077 - Deve retornar lista vazia quando todos possuem estoque", () => {
      repository.update(data => {
        data.products.forEach(product => {
          product.quantity = 5;
        });
      });

      expect(service.outOfStock()).toEqual([]);
    });

  });

  describe("totalValue", () => {

    it("CT078 - Deve calcular o valor total do estoque", () => {
      expect(service.totalValue()).toBe(1250);
    });

    it("CT079 - Deve retornar zero para estoque vazio", () => {
      const emptyRepository = new MemoryRepository();
      const emptyService = new ReportService(emptyRepository);

      expect(emptyService.totalValue()).toBe(0);
    });

  });

  describe("totalUnits", () => {

    it("CT080 - Deve calcular o total de unidades", () => {
      expect(service.totalUnits()).toBe(15n);
    });

    it("CT081 - Deve retornar zero para estoque vazio", () => {
      const emptyRepository = new MemoryRepository();
      const emptyService = new ReportService(emptyRepository);

      expect(emptyService.totalUnits()).toBe(0n);
    });

    it("CT082 - Deve calcular grandes quantidades sem perda de precisão", () => {
      repository.update(data => {
        data.products = data.products.slice(0, 2);

        data.products.forEach(product => {
          product.quantity = Number.MAX_SAFE_INTEGER;
        });
      });

      expect(service.totalUnits()).toBe(18014398509481982n);
    });

  });

});