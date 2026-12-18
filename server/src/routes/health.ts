import { healthResponseSchema } from "@aissistant/shared"
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod"
import { sql } from "../db/client.ts"

export const healthRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/health",
    {
      schema: {
        response: { 200: healthResponseSchema, 503: healthResponseSchema },
      },
    },
    async (request, reply) => {
      try {
        await sql`select 1`
        return { status: "ok", db: "ok" } as const
      } catch (err) {
        request.log.error({ err }, "database health check failed")
        return reply.code(503).send({ status: "error", db: "error" })
      }
    },
  )
}
