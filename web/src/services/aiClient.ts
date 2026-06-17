import { pageManifestPayload } from '../data/pageManifest'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'

export type AIPlanResponse = {
  reply: string
  plan: {
    actions: unknown[]
  }
}

export async function requestAIPlan(message: string, currentPath: string): Promise<AIPlanResponse> {
  const response = await fetch(`${apiBaseUrl}/api/ai/plan/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      current_path: currentPath,
      manifest: pageManifestPayload,
    }),
  })

  const payload = await response.json()
  if (!response.ok) {
    throw new Error(payload.detail ?? payload.error ?? 'AI 编排失败')
  }

  return payload as AIPlanResponse
}
