import { describe, it, expect, beforeEach } from "vitest";
import { CategoryService } from "../src/services/category.service.ts";
import { MemoryRepository } from "./helpers/memory.repository.ts";
import { createInventoryData } from "./helpers/fixtures.ts";

describe("CategoryService", () => {

  let repository: MemoryRepository;
  let service: CategoryService;

  beforeEach(() => {
    repository = new MemoryRepository(createInventoryData());
    service = new CategoryService(repository, () => "C04");
  });

  describe("create", () => {

    it("CT029 - Deve cadastrar uma categoria válida", () => {
      const result = service.create("Eletrônicos");

      expect(result).toEqual({
        id: "C04",
        name: "Eletrônicos"
      });

      expect(service.list()).toHaveLength(4);
    });

    it("CT030 - Deve rejeitar categoria duplicada", () => {
      expect(() => service.create("Informática"))
        .toThrowError(expect.objectContaining({
          code: "DUPLICATE_CATEGORY"
        }));
    });

    it("CT031 - Deve identificar duplicidade após normalização", () => {
      expect(() => service.create(" informática "))
        .toThrowError(expect.objectContaining({
          code: "DUPLICATE_CATEGORY"
        }));
    });

    it("CT032 - Deve rejeitar nome vazio", () => {
      expect(() => service.create(""))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

    it("CT033 - Deve remover espaços externos do nome", () => {
      const result = service.create(" Eletrônicos ");

      expect(result.name).toBe("Eletrônicos");
    });

  });

  describe("list", () => {

    it("CT034 - Deve listar as categorias cadastradas", () => {
      expect(service.list())
        .toEqual(createInventoryData().categories);
    });

    it("CT035 - Deve retornar lista vazia", () => {
      const emptyRepository = new MemoryRepository();
      const emptyService = new CategoryService(emptyRepository);

      expect(emptyService.list()).toEqual([]);
    });

  });

  describe("search", () => {

    it("CT036 - Deve pesquisar categoria pelo ID", () => {
      expect(service.search("C01")).toEqual([
        { id: "C01", name: "Informática" }
      ]);
    });

    it("CT037 - Deve pesquisar pelo nome parcial", () => {
      expect(service.search("perif")).toEqual([
        { id: "C02", name: "Periféricos" }
      ]);
    });

    it("CT038 - Deve retornar lista vazia para termo inexistente", () => {
      expect(service.search("Inexistente")).toEqual([]);
    });

    it("CT039 - Deve rejeitar termo de pesquisa vazio", () => {
      expect(() => service.search(""))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

  });

  describe("update", () => {

    it("CT040 - Deve atualizar uma categoria existente", () => {
      const result = service.update("C03", "Eletrônicos");

      expect(result).toEqual({
        id: "C03",
        name: "Eletrônicos"
      });

      expect(service.search("C03")).toEqual([result]);
    });

    it("CT041 - Deve rejeitar atualização com nome duplicado", () => {
      expect(() => service.update("C03", "Informática"))
        .toThrowError(expect.objectContaining({
          code: "DUPLICATE_CATEGORY"
        }));
    });

    it("CT042 - Deve permitir manter o nome atual", () => {
      const result = service.update("C03", "Acessórios");

      expect(result.name).toBe("Acessórios");
    });

    it("CT043 - Deve rejeitar atualização de categoria inexistente", () => {
      expect(() => service.update("C99", "Eletrônicos"))
        .toThrowError(expect.objectContaining({
          code: "NOT_FOUND"
        }));
    });

    it("CT044 - Deve rejeitar atualização com nome vazio", () => {
      expect(() => service.update("C03", ""))
        .toThrowError(expect.objectContaining({
          code: "INVALID_INPUT"
        }));
    });

  });

  describe("delete", () => {

    it("CT045 - Deve excluir categoria sem produtos vinculados", () => {
      service.delete("C03");

      expect(service.list()).toHaveLength(2);
      expect(service.search("C03")).toEqual([]);
    });

    it("CT046 - Deve impedir exclusão de categoria em uso", () => {
      expect(() => service.delete("C01"))
        .toThrowError(expect.objectContaining({
          code: "CATEGORY_IN_USE"
        }));

      expect(service.list()).toHaveLength(3);
    });

    it("CT047 - Deve rejeitar exclusão de categoria inexistente", () => {
      expect(() => service.delete("C99"))
        .toThrowError(expect.objectContaining({
          code: "NOT_FOUND"
        }));
    });

  });

});
