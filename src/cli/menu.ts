import { createInterface } from "node:readline";
import { stdin, stdout } from "node:process";
import { BusinessError } from "../errors/business.error.ts";
import type { Product, ProductUpdate } from "../models/product.ts";
import type { CategoryService } from "../services/category.service.ts";
import type { ProductService } from "../services/product.service.ts";
import type { InventoryService } from "../services/inventory.service.ts";
import type { ReportService } from "../services/report.service.ts";

interface Services {
  products: ProductService;
  categories: CategoryService;
  inventory: InventoryService;
  reports: ReportService;
}

type Ask = (prompt: string) => Promise<string>;
type MenuOptions = Record<string, [label: string, action: () => void | Promise<void>]>;

class EndOfInput extends Error {}

function parseNumber(value: string): number {
  if (!/^-?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(value)) {
    throw new BusinessError("INVALID_INPUT", "Informe um número válido, sem separador de milhares.");
  }
  return Number(value.replace(",", "."));
}

function showRows(rows: object[]): void {
  if (rows.length === 0) {
    console.log("Nenhum registro encontrado.");
    return;
  }
  console.table(rows);
}

function showProducts(products: Product[], categories: CategoryService): void {
  const names = new Map(categories.list().map(({ id, name }) => [id, name]));
  showRows(products.map((product) => ({
    ID: product.id,
    SKU: product.sku,
    Nome: product.name,
    Descrição: product.description,
    Categoria: names.get(product.categoryId) ?? product.categoryId,
    "Preço unitário": product.unitPrice,
    Estoque: product.quantity,
    "Estoque mínimo": product.minimumQuantity,
  })));
}

function showCategories(categories: ReturnType<CategoryService["list"]>): void {
  showRows(categories.map(({ id, name }) => ({ ID: id, Nome: name })));
}

async function choose(title: string, exit: string, options: MenuOptions, ask: Ask): Promise<void> {
  while (true) {
    console.log(`\n${title}`);
    for (const [key, [label]] of Object.entries(options)) {
      console.log(`${key}. ${label}`);
    }
    console.log(`0. ${exit}`);
    const answer = await ask("Opção: ");
    if (answer === "0") {
      return;
    }
    if (!Object.hasOwn(options, answer)) {
      console.log("Opção inválida. Escolha uma opção do menu.");
      continue;
    }
    try {
      await options[answer][1]();
    } catch (error) {
      if (error instanceof EndOfInput) {
        throw error;
      }
      const message = error instanceof BusinessError
        ? error.message
        : "Não foi possível concluir a operação. Verifique o acesso ao arquivo de estoque.";
      console.error(`Erro: ${message}`);
    }
  }
}

async function readProductChanges(ask: Ask, categories: CategoryService): Promise<ProductUpdate> {
  console.log("Pressione Enter para manter o valor atual. Use - para limpar a descrição.");
  const sku = await ask("Novo SKU: ");
  const name = await ask("Novo nome: ");
  const description = await ask("Nova descrição: ");
  showCategories(categories.list());
  const categoryId = await ask("Novo ID da categoria: ");
  const price = await ask("Novo preço unitário: ");
  const minimum = await ask("Nova quantidade mínima: ");
  return {
    ...(sku && { sku }),
    ...(name && { name }),
    ...(description && { description: description === "-" ? "" : description }),
    ...(categoryId && { categoryId }),
    ...(price && { unitPrice: parseNumber(price) }),
    ...(minimum && { minimumQuantity: parseNumber(minimum) }),
  };
}

function productMenu(ask: Ask, { products, categories }: Services): Promise<void> {
  return choose("Produtos", "Voltar", {
    1: ["Cadastrar produto", async () => {
      showCategories(categories.list());
      const product = products.create({
        sku: await ask("SKU: "),
        name: await ask("Nome: "),
        description: await ask("Descrição: "),
        categoryId: await ask("ID da categoria: "),
        unitPrice: parseNumber(await ask("Preço unitário: ")),
        quantity: parseNumber(await ask("Quantidade inicial: ")),
        minimumQuantity: parseNumber(await ask("Quantidade mínima: ")),
      });
      console.log(`Produto cadastrado. ID: ${product.id}`);
    }],
    2: ["Listar produtos", () => showProducts(products.list(), categories)],
    3: ["Buscar por SKU ou nome", async () => showProducts(products.search(await ask("SKU ou nome: ")), categories)],
    4: ["Atualizar produto", async () => {
      showProducts(products.list(), categories);
      const id = await ask("ID do produto: ");
      products.update(id, await readProductChanges(ask, categories));
      console.log("Produto atualizado.");
    }],
    5: ["Excluir produto", async () => {
      showProducts(products.list(), categories);
      products.delete(await ask("ID do produto: "));
      console.log("Produto excluído.");
    }],
  }, ask);
}

function categoryMenu(ask: Ask, { categories }: Services): Promise<void> {
  return choose("Categorias", "Voltar", {
    1: ["Cadastrar categoria", async () => {
      const category = categories.create(await ask("Nome da categoria: "));
      console.log(`Categoria cadastrada. ID: ${category.id}`);
    }],
    2: ["Listar categorias", () => showCategories(categories.list())],
    3: ["Buscar categoria", async () => showCategories(categories.search(await ask("ID ou nome: ")))],
    4: ["Atualizar categoria", async () => {
      showCategories(categories.list());
      categories.update(await ask("ID da categoria: "), await ask("Novo nome: "));
      console.log("Categoria atualizada.");
    }],
    5: ["Excluir categoria", async () => {
      showCategories(categories.list());
      categories.delete(await ask("ID da categoria: "));
      console.log("Categoria excluída.");
    }],
  }, ask);
}

function reportMenu(ask: Ask, { reports, categories }: Services): Promise<void> {
  const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  return choose("Relatórios", "Voltar", {
    1: ["Produtos com estoque baixo", () => showProducts(reports.lowStock(), categories)],
    2: ["Produtos sem estoque", () => showProducts(reports.outOfStock(), categories)],
    3: ["Valor total do estoque", () => console.log(`Valor total: ${currency.format(reports.totalValue())}`)],
    4: ["Quantidade total de unidades", () => console.log(`Total de unidades: ${reports.totalUnits().toLocaleString("pt-BR")}`)],
  }, ask);
}

async function registerMovement(ask: Ask, services: Services, receive: boolean): Promise<void> {
  showProducts(services.products.list(), services.categories);
  const id = await ask("ID do produto: ");
  const quantity = parseNumber(await ask("Quantidade: "));
  if (receive) {
    services.inventory.receive(id, quantity);
  } else {
    services.inventory.withdraw(id, quantity);
  }
  console.log("Movimentação registrada.");
}

export async function runMenu(services: Services): Promise<void> {
  const terminal = createInterface({ input: stdin, output: stdout });
  const lines = terminal[Symbol.asyncIterator]();
  const ask: Ask = async (prompt) => {
    stdout.write(prompt);
    const line = await lines.next();
    if (line.done) {
      throw new EndOfInput();
    }
    return line.value.trim();
  };

  const { inventory, categories } = services;
  try {
    await choose("Gerenciamento de estoque", "Sair", {
      1: ["Gerenciar produtos", () => productMenu(ask, services)],
      2: ["Gerenciar categorias", () => categoryMenu(ask, services)],
      3: ["Registrar entrada de estoque", () => registerMovement(ask, services, true)],
      4: ["Registrar saída de estoque", () => registerMovement(ask, services, false)],
      5: ["Consultar estoque", async () => {
        const id = await ask("ID do produto (Enter para todos): ");
        showProducts(inventory.balance(id || undefined), categories);
      }],
      6: ["Consultar histórico de movimentações", async () => {
        const id = await ask("ID do produto (Enter para todos): ");
        showRows(inventory.history(id || undefined).map((movement) => ({
          Produto: movement.productId,
          Tipo: movement.type === "entrada" ? "Entrada" : "Saída",
          Quantidade: movement.quantity,
          Data: new Date(movement.date).toLocaleString("pt-BR"),
        })));
      }],
      7: ["Consultar relatórios", () => reportMenu(ask, services)],
    }, ask);
  } catch (error) {
    if (!(error instanceof EndOfInput)) {
      throw error;
    }
  } finally {
    terminal.close();
  }
  console.log("Programa encerrado.");
}
