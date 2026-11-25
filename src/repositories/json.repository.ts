import { randomUUID } from "node:crypto";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { BusinessError } from "../errors/business.error.ts";
import { isInventoryData } from "./inventory-data.validator.ts";
import type { InventoryData, InventoryRepository } from "./inventory.repository.ts";

export class JsonRepository implements InventoryRepository {
  private readonly filePath: string;

  constructor(filePath: string) {
    this.filePath = filePath;
  }

  read(): InventoryData {
    if (!existsSync(this.filePath)) {
      return this.update((data) => data);
    }
    return this.readFile();
  }

  update<T>(change: (data: InventoryData) => T): T {
    mkdirSync(dirname(this.filePath), { recursive: true });
    const lockPath = `${this.filePath}.lock`;
    const lock = this.acquireLock(lockPath);
    try {
      const data = existsSync(this.filePath)
        ? this.readFile()
        : { products: [], categories: [], movements: [] };
      const result = change(data);
      if (!isInventoryData(data)) {
        throw new BusinessError("INVALID_INPUT", "A alteração produziria dados de estoque inconsistentes.");
      }
      this.save(data);
      return result;
    } finally {
      closeSync(lock);
      rmSync(lockPath);
    }
  }

  private acquireLock(path: string): number {
    try {
      return openSync(path, "wx");
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "EEXIST") {
        throw new BusinessError("STORAGE_BUSY", "O estoque está bloqueado para gravação. Tente novamente.", { cause: error });
      }
      throw error;
    }
  }

  private readFile(): InventoryData {
    const content = readFileSync(this.filePath, "utf8");
    let data: unknown;
    const message = `O arquivo de estoque está corrompido ou inconsistente: ${this.filePath}`;
    try {
      data = JSON.parse(content);
    } catch (error) {
      throw new BusinessError("CORRUPTED_DATA", message, { cause: error });
    }
    if (!isInventoryData(data)) {
      throw new BusinessError("CORRUPTED_DATA", message);
    }
    return data;
  }

  private save(data: InventoryData): void {
    const temporaryPath = `${this.filePath}.${randomUUID()}.tmp`;
    try {
      writeFileSync(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, { encoding: "utf8", flag: "wx" });
      renameSync(temporaryPath, this.filePath);
    } finally {
      rmSync(temporaryPath, { force: true });
    }
  }
}
