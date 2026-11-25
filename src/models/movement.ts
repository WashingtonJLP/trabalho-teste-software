export type MovementType = "entrada" | "saida";

export interface Movement {
  productId: string;
  type: MovementType;
  quantity: number;
  date: string;
}
