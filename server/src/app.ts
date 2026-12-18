import cookie from "@fastify/cookie"
import Fastify from "fastify"
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod"
import { env } from "./env.ts"
import { healthRoutes } from "./routes/health.ts"

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: env.NODE_ENV === "production" ? "info" : "debug",
    },
  }).withTypeProvider<ZodTypeProvider>()

  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)

  await app.register(cookie, { secret: env.SESSION_SECRET })

  await app.register(
    async (api) => {
      await api.register(healthRoutes)
    },
    { prefix: "/api" },
  )

  return app
}
