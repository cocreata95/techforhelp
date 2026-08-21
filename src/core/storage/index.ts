import { JsonStorageProvider } from './JsonStorageProvider';
import { IStorageProvider } from './IStorageProvider';

let defaultStorageInstance: IStorageProvider | null = null;

export function getStorageProvider(): IStorageProvider {
  if (!defaultStorageInstance) {
    defaultStorageInstance = new JsonStorageProvider();
  }
  return defaultStorageInstance;
}

export * from './IStorageProvider';
export * from './JsonStorageProvider';
