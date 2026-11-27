import type { InventoryData } from "../../src/repositories/inventory.repository.ts";

export function createInventoryData(): InventoryData {
  return {
    categories: [
      { id: "C01", name: "Informática" },
      { id: "C02", name: "Periféricos" },
      { id: "C03", name: "Acessórios" }
    ],

    products: [
      {
        id: "P01",
        sku: "TEC001",
        name: "Teclado",
        description: "Teclado USB",
        categoryId: "C01",
        unitPrice: 100,
        quantity: 10,
        minimumQuantity: 3
      },
      {
        id: "P02",
        sku: "MOU001",
        name: "Mouse",
        description: "Mouse óptico",
        categoryId: "C02",
        unitPrice: 50,
        quantity: 5,
        minimumQuantity: 5
      },
      {
        id: "P03",
        sku: "CAB001",
        name: "Cabo USB",
        description: "Cabo de 1 metro",
        categoryId: "C02",
        unitPrice: 20,
        quantity: 0,
        minimumQuantity: 2
      }
    ],

    movements: []
  };
}
