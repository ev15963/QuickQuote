/**
 * Migration runner.
 *
 * Plain .sql files in db/migrations, applied in filename order, each inside a
 * transaction, recorded in the schema_migrations table. No ORM and no extra
 * dependency — it uses the `pg` pool the app already has.
 *
 *   npm run db:migrate          apply pending migrations
 *   npm run db:migrate:status   list applied / pending
 *
 * Adding a migration: create db/migrations/000N_short_name.sql. Never edit a
 * file that has already been applied — the checksum check will refuse it.
 */
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { closePool, getPool } from './pool.js';
import { hasDatabase } from '../config.js';

// Resolved from the project root, so the same path works for `tsx` in
// development and for the compiled output in production (npm scripts always
// run with the package root as the working directory).
const migrationsDir = path.resolve(process.cwd(), 'db/migrations');

// Guards against two deploys migrating at the same time.
const LOCK_ID = 4_812_001;

interface Migration {
  version: string;
  sql: string;
  checksum: string;
}

async function loadMigrations(): Promise<Migration[]> {
  const entries = await readdir(migrationsDir);
  const files = entries.filter((file) => file.endsWith('.sql')).sort();

  return Promise.all(
    files.map(async (file) => {
      const sql = await readFile(path.join(migrationsDir, file), 'utf8');
      return {
        version: file.replace(/\.sql$/, ''),
        sql,
        checksum: createHash('sha256').update(sql).digest('hex').slice(0, 16),
      };
    }),
  );
}

async function ensureMigrationsTable(): Promise<void> {
  await getPool().query(`
    create table if not exists schema_migrations (
      version    text primary key,
      checksum   text        not null,
      applied_at timestamptz not null default now()
    )
  `);
}

async function appliedMigrations(): Promise<Map<string, string>> {
  const { rows } = await getPool().query<{ version: string; checksum: string }>(
    'select version, checksum from schema_migrations order by version',
  );

  return new Map(rows.map((row) => [row.version, row.checksum]));
}

async function migrate(): Promise<void> {
  await ensureMigrationsTable();

  const migrations = await loadMigrations();
  const applied = await appliedMigrations();
  const client = await getPool().connect();

  try {
    await client.query('select pg_advisory_lock($1)', [LOCK_ID]);

    for (const migration of migrations) {
      const previousChecksum = applied.get(migration.version);

      if (previousChecksum) {
        if (previousChecksum !== migration.checksum) {
          throw new Error(
            `Migration ${migration.version} was modified after it was applied. ` +
              'Add a new migration instead of editing an applied one.',
          );
        }
        continue;
      }

      console.log(`applying ${migration.version}`);

      try {
        await client.query('begin');
        await client.query(migration.sql);
        await client.query('insert into schema_migrations (version, checksum) values ($1, $2)', [
          migration.version,
          migration.checksum,
        ]);
        await client.query('commit');
      } catch (error) {
        await client.query('rollback');
        throw error;
      }
    }

    console.log('migrations up to date');
  } finally {
    await client.query('select pg_advisory_unlock($1)', [LOCK_ID]);
    client.release();
  }
}

async function status(): Promise<void> {
  await ensureMigrationsTable();

  const migrations = await loadMigrations();
  const applied = await appliedMigrations();

  for (const migration of migrations) {
    console.log(`${applied.has(migration.version) ? 'applied' : 'pending'}  ${migration.version}`);
  }
}

async function main(): Promise<void> {
  if (!hasDatabase) {
    throw new Error('DATABASE_URL is not set — see .env.example');
  }

  const command = process.argv[2] ?? 'up';

  if (command === 'status') {
    await status();
  } else if (command === 'up') {
    await migrate();
  } else {
    throw new Error(`Unknown command: ${command} (expected "up" or "status")`);
  }
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await closePool();
}
