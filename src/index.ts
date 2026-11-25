import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { runMenu } from "./cli/menu.ts";
import { JsonRepository } from "./repositories/json.repository.ts";
import { CategoryService } from "./services/category.service.ts";
import { InventoryService } from "./services/inventory.service.ts";
import { ProductService } from "./services/product.service.ts";
import { ReportService } from "./services/report.service.ts";
import { BusinessError } from "./errors/business.error.ts";

export async function main(filePath = resolve(import.meta.dirname, "..", "data", "inventory.json")): Promise<void> {
  const repository = new JsonRepository(filePath);
  repository.read();
  await runMenu({
    products: new ProductService(repository),
    categories: new CategoryService(repository),
    inventory: new InventoryService(repository),
    reports: new ReportService(repository),
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error: unknown) => {
    const message = error instanceof BusinessError ? error.message : "Não foi possível iniciar o sistema de estoque.";
    console.error(`Erro: ${message}`);
    process.exitCode = 1;
  });
}
