import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi
} from "vitest";

import {
  mkdtempSync,
  writeFileSync,
  rmSync,
  cpSync,
  mkdirSync
} from "node:fs";

import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

import { main } from "../src/index.ts";
import { JsonRepository } from "../src/repositories/json.repository.ts";
import { createInventoryData } from "./helpers/fixtures.ts";

const terminal = vi.hoisted(() => ({
  inputs: [] as string[],
  close: vi.fn()
}));

vi.mock("node:readline", () => ({
  createInterface: () => ({
    async *[Symbol.asyncIterator]() {
      yield* terminal.inputs;
    },
    close: terminal.close
  })
}));

describe("Interface CLI", () => {

  let directory: string;
  let filePath: string;
  let repository: JsonRepository;

  beforeEach(() => {
    directory = mkdtempSync(
      join(tmpdir(), "estoque-cli-")
    );

    filePath = join(directory, "inventory.json");

    repository = new JsonRepository(filePath);

    writeFileSync(
      filePath,
      JSON.stringify(createInventoryData())
    );

    terminal.inputs = [];
    terminal.close.mockClear();

    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "table").mockImplementation(() => {});
    vi.spyOn(process.stdout, "write").mockImplementation(() => true);
  });

  afterEach(() => {
    vi.restoreAllMocks();

    rmSync(directory, {
      recursive: true,
      force: true
    });
  });

  async function execute(...inputs: string[]) {
    terminal.inputs = inputs;
    await main(filePath);
  }

  it("CT144 - Deve apresentar o menu principal", async () => {
    await execute("0");

    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining("Gerenciamento de estoque")
    );
  });

  it("CT145 - Deve informar opção inválida", async () => {
    await execute("99", "0");

    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining("Opção inválida")
    );
  });

  it("CT146 - Deve encerrar ao selecionar zero", async () => {
    await execute("0");

    expect(console.log).toHaveBeenCalledWith(
      "Programa encerrado."
    );

    expect(terminal.close).toHaveBeenCalled();
  });

  it("CT147 - Deve retornar do submenu ao menu principal", async () => {
    await execute("1", "0", "0");

    expect(console.log).toHaveBeenCalledWith(
      "\nProdutos"
    );

    const calls = vi.mocked(console.log).mock.calls;

    const mainMenuCalls = calls.filter(
      ([message]) =>
        message === "\nGerenciamento de estoque"
    );

    expect(mainMenuCalls).toHaveLength(2);
  });

  it("CT148 - Deve interpretar preço com vírgula", async () => {
    await execute(
      "1",
      "1",
      "NOV001",
      "Novo produto",
      "Descrição",
      "C01",
      "10,50",
      "0",
      "1",
      "0",
      "0"
    );

    const product = repository.read().products.find(
      p => p.sku === "NOV001"
    );

    expect(product?.unitPrice).toBe(10.50);
  });

  it("CT149 - Deve interpretar preço com ponto", async () => {
    await execute(
      "1",
      "1",
      "NOV002",
      "Novo produto",
      "Descrição",
      "C01",
      "10.50",
      "0",
      "1",
      "0",
      "0"
    );

    const product = repository.read().products.find(
      p => p.sku === "NOV002"
    );

    expect(product?.unitPrice).toBe(10.50);
  });

  it("CT150 - Deve rejeitar texto em campo numérico", async () => {
    await execute(
      "1",
      "1",
      "NOV003",
      "Novo produto",
      "Descrição",
      "C01",
      "abc",
      "0",
      "0"
    );

    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining("Informe um número válido")
    );

    expect(console.log).toHaveBeenCalledWith(
      "Programa encerrado."
    );

    expect(repository.read().products).toHaveLength(3);
  });

  it("CT151 - Deve informar ausência de registros", async () => {
    writeFileSync(filePath, JSON.stringify({
      categories: [],
      products: [],
      movements: []
    }));

    await execute("1", "2", "0", "0");

    expect(console.log).toHaveBeenCalledWith(
      "Nenhum registro encontrado."
    );
  });

  it("CT152 - Deve manter valores quando os campos ficam vazios", async () => {
    const original = repository.read().products[0];

    await execute(
      "1",
      "4",
      "P01",
      "",
      "",
      "",
      "",
      "",
      "",
      "0",
      "0"
    );

    expect(repository.read().products[0])
      .toEqual(original);

    expect(console.log).toHaveBeenCalledWith(
      "Produto atualizado."
    );
  });

  it("CT153 - Deve limpar descrição utilizando hífen", async () => {
    await execute(
      "1",
      "4",
      "P01",
      "",
      "",
      "-",
      "",
      "",
      "",
      "0",
      "0"
    );

    const product = repository.read().products.find(
      p => p.id === "P01"
    );

    expect(product?.description).toBe("");
  });

  it("CT154 - Deve apresentar erro sem encerrar o sistema", async () => {
    const original = repository.read();

    await execute(
      "4",
      "P01",
      "11",
      "5",
      "P01",
      "0"
    );

    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining("Estoque insuficiente")
    );

    expect(console.table).toHaveBeenCalled();

    expect(repository.read()).toEqual(original);

    expect(console.log).toHaveBeenCalledWith(
      "Programa encerrado."
    );
  });

  it("CT155 - Deve encerrar corretamente após EOF", async () => {
    await execute();

    expect(terminal.close).toHaveBeenCalled();

    expect(console.log).toHaveBeenCalledWith(
      "Programa encerrado."
    );
  });

  it("CT156 - Deve encerrar com código 1 diante de JSON corrompido", () => {
    const sourceDirectory = join(directory, "src");
    const dataDirectory = join(directory, "data");

    cpSync(
      new URL("../src/", import.meta.url),
      sourceDirectory,
      { recursive: true }
    );

    mkdirSync(dataDirectory);

    writeFileSync(
      join(dataDirectory, "inventory.json"),
      "{ json corrompido"
    );

    writeFileSync(
      join(directory, "package.json"),
      JSON.stringify({ type: "module" })
    );

    const result = spawnSync(
      process.execPath,
      [join(sourceDirectory, "index.ts")],
      {
        encoding: "utf8",
        input: "",
        timeout: 5000
      }
    );

    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Erro:");
  });

});