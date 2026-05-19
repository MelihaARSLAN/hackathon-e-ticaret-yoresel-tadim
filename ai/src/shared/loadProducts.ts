import { dirname, join } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

/** Proje kökündeki src/data/products.js — Windows uyumlu yol */
export async function loadProductsModule() {
  const here = dirname(fileURLToPath(import.meta.url))
  const productsPath = join(here, '../../../src/data/products.js')
  return import(pathToFileURL(productsPath).href)
}
