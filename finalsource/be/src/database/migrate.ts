import { createDataSource } from './data-source';

async function migrate(): Promise<void> {
  const source = createDataSource();
  try {
    await source.initialize();
    const applied = await source.runMigrations();
    console.log(`Applied ${applied.length} migration(s).`);
  } finally {
    if (source.isInitialized) await source.destroy();
  }
}

void migrate().catch(() => { console.error('Migration failed; inspect the local database state.'); process.exitCode = 1; });
