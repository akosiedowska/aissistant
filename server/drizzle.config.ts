import { existsSync } from "node:fs"
import { defineConfig } from "drizzle-kit"

// drizzle-kit does not load .env itself; use Node's built-in loader.
if (existsSync("../.env")) process.loadEnvFile("../.env")

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
