import type {
  InventoryData,
  InventoryRepository
} from "../../src/repositories/inventory.repository.ts";

export class MemoryRepository implements InventoryRepository {

  private data: InventoryData;

  constructor(initialData: InventoryData = {
    products: [],
    categories: [],
    movements: []
  }) {
    this.data = structuredClone(initialData);
  }

  read(): InventoryData {
    return structuredClone(this.data);
  }

  update<T>(change: (data: InventoryData) => T): T {
    const copy = structuredClone(this.data);
    const result = change(copy);

    this.data = structuredClone(copy);

    return result;
  }
}