/**
 * SQL Injection koruması — HER ZAMAN parametreli sorgu kullanın.
 * Bu modül raw string birleştirmeyi engeller.
 */

export type QueryParam = string | number | boolean | null | Date

const IDENTIFIER = /^[a-z_][a-z0-9_]*$/i

/** Tablo/sütun adı whitelist */
export function assertIdentifier(name: string): string {
  if (!IDENTIFIER.test(name)) {
    throw new Error(`Invalid SQL identifier: ${name}`)
  }
  return name
}

/** Parametreli sorgu şablonu — $1, $2 ... (pg) */
export function buildParameterizedQuery(
  table: string,
  columns: string[],
  where?: { column: string; op: '=' | '>' | '<' | 'IN' },
): { text: string; paramCount: number } {
  const safeTable = assertIdentifier(table)
  const safeCols = columns.map(assertIdentifier).join(', ')
  let text = `SELECT ${safeCols} FROM ${safeTable}`
  let paramCount = 0

  if (where) {
    const col = assertIdentifier(where.column)
    if (where.op === 'IN') {
      text += ` WHERE ${col} = ANY($1)`
      paramCount = 1
    } else {
      text += ` WHERE ${col} ${where.op} $1`
      paramCount = 1
    }
  }

  return { text, paramCount }
}

/**
 * ÖRNEK — node-pg ile güvenli sorgu:
 *
 * const { text } = buildParameterizedQuery('products', ['id', 'name'], { column: 'id', op: '=' })
 * const result = await pool.query(text, [productId])
 *
 * ASLA: pool.query(`SELECT * FROM products WHERE id = '${productId}'`)
 */

export async function safeQueryExample(
  pool: { query: (text: string, params?: QueryParam[]) => Promise<unknown> },
  productId: string,
): Promise<unknown> {
  const { text } = buildParameterizedQuery('products', ['id', 'name', 'price'], {
    column: 'id',
    op: '=',
  })
  return pool.query(text, [productId])
}
