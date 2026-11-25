import { BusinessError } from "../errors/business.error.ts";
import type { Movement, MovementType } from "../models/movement.ts";
import type { Product } from "../models/product.ts";
import type { InventoryRepository } from "../repositories/inventory.repository.ts";
import { validateMovementQuantity, validateQuantity } from "../validators/inventory.validator.ts";
import { findProductById } from "./product.service.ts";

export class InventoryService {
  private readonly repository: InventoryRepository;
  private readonly now: () => Date;

  constructor(repository: InventoryRepository, now: () => Date = () => new Date()) {
    this.repository = repository;
    this.now = now;
  }

  receive(productId: string, quantity: number): Movement {
    return this.record(productId, "entrada", quantity);
  }

  withdraw(productId: string, quantity: number): Movement {
    return this.record(productId, "saida", quantity);
  }

  balance(productId?: string): Product[] {
    const data = this.repository.read();
    return productId === undefined ? data.products : [findProductById(data, productId)];
  }

  history(productId?: string): Movement[] {
    const data = this.repository.read();
    if (productId === undefined) {
      return data.movements;
    }
    findProductById(data, productId);
    return data.movements.filter((movement) => movement.productId === productId);
  }

  private record(productId: string, type: MovementType, quantity: number): Movement {
    validateMovementQuantity(quantity);
    return this.repository.update((data) => {
      const product = findProductById(data, productId);
      if (type === "saida" && quantity > product.quantity) {
        throw new BusinessError("INSUFFICIENT_STOCK", `Estoque insuficiente. Saldo disponível: ${product.quantity}.`);
      }
      const balance = type === "entrada" ? product.quantity + quantity : product.quantity - quantity;
      validateQuantity(balance, "O saldo resultante");
      const movement = { productId, type, quantity, date: this.now().toISOString() };
      product.quantity = balance;
      data.movements.push(movement);
      return movement;
    });
  }
}
