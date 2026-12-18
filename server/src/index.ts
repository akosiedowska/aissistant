import { buildApp } from "./app.ts"
import { sql } from "./db/client.ts"
import { env } from "./env.ts"

const app = await buildApp()

const shutdown = async () => {
  await app.close()
  await sql.end()
  process.exit(0)
}
process.on("SIGINT", shutdown)
process.on("SIGTERM", shutdown)

try {
  await app.listen({
    port: env.PORT,
    host: env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1",
  })
} catch (err) {
  app.log.error(err)
  process.exit(1)
}
