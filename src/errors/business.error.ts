export type BusinessErrorCode =
  | "INVALID_INPUT"
  | "NOT_FOUND"
  | "DUPLICATE_SKU"
  | "DUPLICATE_CATEGORY"
  | "CATEGORY_IN_USE"
  | "PRODUCT_IN_USE"
  | "INSUFFICIENT_STOCK"
  | "CORRUPTED_DATA"
  | "STORAGE_BUSY";

export class BusinessError extends Error {
  readonly code: BusinessErrorCode;

  constructor(code: BusinessErrorCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "BusinessError";
    this.code = code;
  }
}
