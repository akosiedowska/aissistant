import type { HealthResponse } from "@aissistant/shared"
import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { api, ApiError } from "@/lib/api"

export const Route = createFileRoute("/")({
  component: HomePage,
})

function useHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      try {
        return await api<HealthResponse>("/health")
      } catch (err) {
        // 503 still carries a health body describing what is down
        if (err instanceof ApiError && err.status === 503) {
          return err.body as HealthResponse
        }
        throw err
      }
    },
  })
}

function HomePage() {
  const health = useHealth()

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">aissistant</h1>
      <section className="rounded-lg border p-4 text-sm">
        <h2 className="mb-2 font-medium">System status</h2>
        {health.isPending && <p className="text-muted-foreground">Checking...</p>}
        {health.isError && <p className="text-destructive">Server: unreachable</p>}
        {health.data && (
          <ul className="space-y-1">
            <li>Server: ok</li>
            <li>Database: {health.data.db}</li>
          </ul>
        )}
      </section>
    </main>
  )
}
