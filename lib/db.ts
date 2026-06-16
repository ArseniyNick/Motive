import { Pool } from 'pg';

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 5432,
  database: process.env.DB_DATABASE,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

/**
 * Выполняет запрос к PostgreSQL.
 * Параметры передаются как объект: { email: 'x' } -> в запросе используйте $1, $2 по порядку ключей.
 * Либо передайте массив values — тогда в sql используйте $1, $2, ...
 */
export async function query<T = unknown>(
  sql: string,
  params?: { [key: string]: unknown } | unknown[]
): Promise<T[]> {
  const client = await pool.connect();
  try {
    let values: unknown[] = [];
    let preparedSql = sql;

    if (params) {
      if (Array.isArray(params)) {
        values = params;
      } else {
        const keys = Object.keys(params);
        values = keys.map((k) => params[k]);
        // Заменяем @key на $1, $2, ... по порядку ключей
        keys.forEach((key, i) => {
          const re = new RegExp('@' + key + '\\b', 'g');
          preparedSql = preparedSql.replace(re, `$${i + 1}`);
        });
      }
    }

    const result = await client.query(preparedSql, values);
    return (result.rows || []) as T[];
  } catch (err) {
    console.error('Ошибка выполнения запроса:', err);
    throw err;
  } finally {
    client.release();
  }
}

export { pool };
