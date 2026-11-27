import { describe, it, expect, beforeEach } from "vitest";
import { InventoryService } from "../src/services/inventory.service.ts";
import { MemoryRepository } from "./helpers/memory.repository.ts";
import { createInventoryData } from "./helpers/fixtures.ts";

describe("InventoryService", () => {

  let repository: MemoryRepository;
  let service: InventoryService;

  beforeEach(() => {
    repository = new MemoryRepository(createInventoryData());
    service = new InventoryService(repository);
  });

  describe("receive", () => {

    it("CT048 - Deve adicionar cinco unidades ao estoque", () => {
      service.receive("P01", 5);

      expect(service.balance("P01")[0].quantity).toBe(15);
    });

    it("CT049 - Deve adicionar uma unidade a produto sem estoque", () => {
      service.receive("P03", 1);

      expect(service.balance("P03")[0].quantity).toBe(1);
    });

    it("CT050 - Deve rejeitar entrada de zero unidades", () => {
      expect(() => service.receive("P01", 0))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

    it("CT051 - Deve rejeitar entrada negativa", () => {
      expect(() => service.receive("P01", -1))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

    it("CT052 - Deve rejeitar entrada fracionada", () => {
      expect(() => service.receive("P01", 2.5))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

    it("CT053 - Deve rejeitar entrada em produto inexistente", () => {
      expect(() => service.receive("P99", 1))
        .toThrowError(expect.objectContaining({
          code: "NOT_FOUND"
        }));
    });

    it("CT054 - Deve rejeitar saldo superior ao limite seguro", () => {
      expect(() => service.receive("P01", Number.MAX_SAFE_INTEGER))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));

      expect(service.balance("P01")[0].quantity).toBe(10);
      expect(service.history()).toEqual([]);
    });

  });

  describe("withdraw", () => {

    it("CT055 - Deve retirar três unidades do estoque", () => {
      service.withdraw("P01", 3);

      expect(service.balance("P01")[0].quantity).toBe(7);
    });

    it("CT056 - Deve permitir retirada de todo o estoque", () => {
      service.withdraw("P01", 10);

      expect(service.balance("P01")[0].quantity).toBe(0);
    });

    it("CT057 - Deve rejeitar retirada superior ao saldo", () => {
      expect(() => service.withdraw("P01", 11))
        .toThrowError(expect.objectContaining({
          code: "INSUFFICIENT_STOCK"
        }));
    });

    it("CT058 - Deve rejeitar retirada de zero unidades", () => {
      expect(() => service.withdraw("P01", 0))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

    it("CT059 - Deve rejeitar retirada negativa", () => {
      expect(() => service.withdraw("P01", -1))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

    it("CT060 - Deve rejeitar retirada fracionada", () => {
      expect(() => service.withdraw("P01", 1.5))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

    it("CT061 - Deve rejeitar retirada de produto sem estoque", () => {
      expect(() => service.withdraw("P03", 1))
        .toThrowError(expect.objectContaining({
          code: "INSUFFICIENT_STOCK"
        }));
    });

    it("CT062 - Deve rejeitar retirada de produto inexistente", () => {
      expect(() => service.withdraw("P99", 1))
        .toThrowError(expect.objectContaining({
          code: "NOT_FOUND"
        }));
    });

  });

  describe("balance", () => {

    it("CT063 - Deve consultar o saldo de todos os produtos", () => {
      expect(service.balance())
        .toEqual(createInventoryData().products);
    });

    it("CT064 - Deve consultar o saldo de um produto específico", () => {
      const result = service.balance("P01");

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("P01");
      expect(result[0].quantity).toBe(10);
    });

    it("CT065 - Deve rejeitar consulta de produto inexistente", () => {
      expect(() => service.balance("P99"))
        .toThrowError(expect.objectContaining({
          code: "NOT_FOUND"
        }));
    });

  });

  describe("history", () => {

    it("CT066 - Deve retornar o histórico de movimentações", () => {
      service.receive("P01", 5);
      service.withdraw("P01", 3);

      const result = service.history();

      expect(result).toHaveLength(2);

      expect(result[0]).toMatchObject({
        productId: "P01",
        type: "entrada",
        quantity: 5
      });

      expect(result[1]).toMatchObject({
        productId: "P01",
        type: "saida",
        quantity: 3
      });
    });

    it("CT067 - Deve filtrar movimentações por produto", () => {
      service.receive("P01", 5);
      service.receive("P02", 2);

      const result = service.history("P01");

      expect(result).toHaveLength(1);
      expect(result[0].productId).toBe("P01");
      expect(result[0].quantity).toBe(5);
    });

    it("CT068 - Deve retornar histórico vazio", () => {
      expect(service.history()).toEqual([]);
    });

    it("CT069 - Deve rejeitar histórico de produto inexistente", () => {
      expect(() => service.history("P99"))
        .toThrowError(expect.objectContaining({
          code: "NOT_FOUND"
        }));
    });

  });

  describe("Integridade das movimentações", () => {

    it("CT070 - Deve registrar corretamente os dados da movimentação", () => {
      const fixedDate = new Date("2026-11-27T12:00:00.000Z");

      service = new InventoryService(
        repository,
        () => fixedDate
      );

      const result = service.receive("P01", 1);

      expect(result).toEqual({
        productId: "P01",
        type: "entrada",
        quantity: 1,
        date: "2026-11-27T12:00:00.000Z"
      });

      expect(service.history()).toContainEqual(result);
      expect(service.balance("P01")[0].quantity).toBe(11);
    });

    it("CT071 - Deve preservar saldo e histórico após operação inválida", () => {
      const previousData = repository.read();

      expect(() => service.withdraw("P01", 11))
        .toThrowError(expect.objectContaining({
          code: "INSUFFICIENT_STOCK"
        }));

      expect(repository.read()).toEqual(previousData);
    });

  });

});