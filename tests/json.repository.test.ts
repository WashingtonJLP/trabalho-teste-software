import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach
} from "vitest";

import {
  mkdtempSync,
  writeFileSync,
  readFileSync,
  existsSync,
  rmSync
} from "node:fs";

import { tmpdir } from "node:os";
import { join } from "node:path";

import { JsonRepository } from "../src/repositories/json.repository.ts";

describe("JsonRepository", () => {

  let directory: string;
  let filePath: string;
  let repository: JsonRepository;

  const emptyData = {
    products: [],
    categories: [],
    movements: []
  };

  beforeEach(() => {
    directory = mkdtempSync(
      join(tmpdir(), "estoque-test-")
    );

    filePath = join(directory, "inventory.json");

    repository = new JsonRepository(filePath);
  });

  afterEach(() => {
    rmSync(directory, {
      recursive: true,
      force: true
    });
  });

  describe("read", () => {

    it("CT114 - Deve criar arquivo quando ele não existe", () => {
      expect(existsSync(filePath)).toBe(false);

      const result = repository.read();

      expect(result).toEqual(emptyData);
      expect(existsSync(filePath)).toBe(true);
    });

    it("CT115 - Deve recuperar dados de um JSON válido", () => {
      const data = {
        ...emptyData,
        categories: [
          { id: "C01", name: "Informática" }
        ]
      };

      writeFileSync(filePath, JSON.stringify(data));

      expect(repository.read()).toEqual(data);
    });

    it("CT116 - Deve rejeitar JSON com sintaxe inválida", () => {
      writeFileSync(filePath, "{ json invalido");

      expect(() => repository.read())
        .toThrowError(expect.objectContaining({
          code: "CORRUPTED_DATA"
        }));
    });

    it("CT117 - Deve rejeitar JSON com estrutura inválida", () => {
      writeFileSync(filePath, JSON.stringify({
        products: []
      }));

      expect(() => repository.read())
        .toThrowError(expect.objectContaining({
          code: "CORRUPTED_DATA"
        }));
    });

  });

  describe("update", () => {

    it("CT118 - Deve persistir uma categoria válida", () => {
      const category = {
        id: "C01",
        name: "Informática"
      };

      repository.update(data => {
        data.categories.push(category);
      });

      const savedData = JSON.parse(
        readFileSync(filePath, "utf8")
      );

      expect(savedData.categories)
        .toContainEqual(category);
    });

    it("CT119 - Deve rejeitar dados inconsistentes", () => {
      repository.read();

      const original = readFileSync(filePath, "utf8");

      expect(() => repository.update(data => {
        data.categories.push({
          id: "C01",
          name: ""
        });
      })).toThrowError(expect.objectContaining({
        code: "INVALID_INPUT"
      }));

      expect(readFileSync(filePath, "utf8"))
        .toBe(original);
    });

    it("CT120 - Deve preservar arquivo após exceção", () => {
      repository.read();

      const original = readFileSync(filePath, "utf8");

      expect(() => repository.update(data => {
        data.categories.push({
          id: "C01",
          name: "Informática"
        });

        throw new Error("Falha simulada");
      })).toThrow("Falha simulada");

      expect(readFileSync(filePath, "utf8"))
        .toBe(original);
    });

    it("CT121 - Deve rejeitar gravação quando existe um lock", () => {
      repository.read();

      const lockPath = `${filePath}.lock`;

      writeFileSync(lockPath, "");

      expect(() => repository.update(data => {
        data.categories.push({
          id: "C01",
          name: "Informática"
        });
      })).toThrowError(expect.objectContaining({
        code: "STORAGE_BUSY"
      }));

      expect(existsSync(lockPath)).toBe(true);
      expect(repository.read()).toEqual(emptyData);
    });

    it("CT122 - Deve remover lock após operação válida", () => {
      repository.update(data => {
        data.categories.push({
          id: "C01",
          name: "Informática"
        });
      });

      expect(existsSync(`${filePath}.lock`))
        .toBe(false);
    });

    it("CT123 - Deve remover lock após exceção", () => {
      expect(() => repository.update(() => {
        throw new Error("Falha simulada");
      })).toThrow("Falha simulada");

      expect(existsSync(`${filePath}.lock`))
        .toBe(false);
    });

  });

  describe("Integridade e persistência", () => {

    it("CT124 - Deve preservar conteúdo de arquivo corrompido", () => {
      const invalidContent = "{ arquivo corrompido";

      writeFileSync(filePath, invalidContent);

      expect(() => repository.read())
        .toThrowError(expect.objectContaining({
          code: "CORRUPTED_DATA"
        }));

      expect(readFileSync(filePath, "utf8"))
        .toBe(invalidContent);
    });

    it("CT125 - Deve recuperar dados em uma nova instância", () => {
      const category = {
        id: "C01",
        name: "Informática"
      };

      repository.update(data => {
        data.categories.push(category);
      });

      const newRepository = new JsonRepository(filePath);

      expect(newRepository.read().categories)
        .toEqual([category]);
    });

  });

});