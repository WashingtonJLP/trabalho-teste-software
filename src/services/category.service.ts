import { randomUUID } from "node:crypto";
import { BusinessError } from "../errors/business.error.ts";
import type { Category } from "../models/category.ts";
import type { InventoryData, InventoryRepository } from "../repositories/inventory.repository.ts";
import { normalizeText, requiredText } from "../validators/product.validator.ts";

export class CategoryService {
  private readonly repository: InventoryRepository;
  private readonly createId: () => string;

  constructor(repository: InventoryRepository, createId: () => string = randomUUID) {
    this.repository = repository;
    this.createId = createId;
  }

  create(input: string): Category {
    const name = requiredText(input, "O nome da categoria");
    return this.repository.update((data) => {
      this.checkName(data, name);
      const category = { id: this.createId(), name };
      data.categories.push(category);
      return category;
    });
  }

  list(): Category[] {
    return this.repository.read().categories;
  }

  search(query: string): Category[] {
    const term = normalizeText(requiredText(query, "O termo de busca"));
    return this.list().filter(({ id, name }) => normalizeText(id) === term || normalizeText(name).includes(term));
  }

  update(id: string, input: string): Category {
    const name = requiredText(input, "O nome da categoria");
    return this.repository.update((data) => {
      const category = this.findById(data, id);
      this.checkName(data, name, id);
      category.name = name;
      return category;
    });
  }

  delete(id: string): void {
    this.repository.update((data) => {
      const category = this.findById(data, id);
      if (data.products.some((product) => product.categoryId === id)) {
        throw new BusinessError("CATEGORY_IN_USE", "A categoria está associada a produtos.");
      }
      data.categories.splice(data.categories.indexOf(category), 1);
    });
  }

  private findById(data: InventoryData, id: string): Category {
    const category = data.categories.find((item) => item.id === id);
    if (!category) {
      throw new BusinessError("NOT_FOUND", "Categoria não encontrada.");
    }
    return category;
  }

  private checkName(data: InventoryData, name: string, id?: string): void {
    if (data.categories.some((category) => category.id !== id && normalizeText(category.name) === normalizeText(name))) {
      throw new BusinessError("DUPLICATE_CATEGORY", "Já existe uma categoria com esse nome.");
    }
  }
}
