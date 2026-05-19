import "dotenv/config";
import { getAdapter, getAdapterName } from "../src/adapters";

const main = async () => {
  const name = getAdapterName();
  if (name !== "local") {
    console.log(
      `[init-db] active adapter is "${name}". Nothing to init for the local SQLite store.`,
    );
    process.exit(0);
  }
  const adapter = getAdapter();
  const health = await adapter.health();
  if (!health.ok) {
    console.error(`[init-db] local adapter unhealthy: ${health.detail}`);
    process.exit(1);
  }
  console.log(`[init-db] local SQLite ready · ${health.detail}`);
};

main().catch((err) => {
  console.error("[init-db] failed:", err);
  process.exit(1);
});
