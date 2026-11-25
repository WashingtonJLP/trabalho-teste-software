import type { Product } from "../models/product.ts";
import type { InventoryRepository } from "../repositories/inventory.repository.ts";

export class ReportService {
  private readonly repository: InventoryRepository;

  constructor(repository: InventoryRepository) {
    this.repository = repository;
  }

  lowStock(): Product[] {
    return this.repository.read().products.filter(({ quantity, minimumQuantity }) => quantity <= minimumQuantity);
  }

  outOfStock(): Product[] {
    return this.repository.read().products.filter(({ quantity }) => quantity === 0);
  }

  totalValue(): number {
    return this.repository.read().products.reduce((total, product) => total + product.unitPrice * product.quantity, 0);
  }

  totalUnits(): bigint {
    return this.repository.read().products.reduce((total, product) => total + BigInt(product.quantity), 0n);
  }
}
