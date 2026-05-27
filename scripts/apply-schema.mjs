// Applies supabase/schema.sql to a Postgres database.
// Usage: node scripts/apply-schema.mjs "postgresql://...connection-string..."
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import pg from 'pg'

const conn = process.argv[2]
if (!conn) {
  console.error('Missing connection string. Pass it as the first argument.')
  process.exit(1)
}

const __dirname = dirname(fileURLToPath(import.meta.url))
const sql = readFileSync(join(__dirname, '..', 'supabase', 'schema.sql'), 'utf8')

const client = new pg.Client({
  connectionString: conn,
  ssl: { rejectUnauthorized: false },
})

try {
  await client.connect()
  await client.query(sql)
  console.log('✅ Schema applied successfully.')
} catch (err) {
  console.error('❌ Failed to apply schema:', err.message)
  process.exitCode = 1
} finally {
  await client.end()
}
