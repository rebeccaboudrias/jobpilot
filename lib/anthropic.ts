import Anthropic from '@anthropic-ai/sdk'
import fs from 'fs'
import path from 'path'

function resolveApiKey(): string {
  // process.env vars may be blanked out by the shell harness; read .env.local directly
  if (process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY
  try {
    const content = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf8')
    const match = content.match(/^ANTHROPIC_API_KEY=(.+)$/m)
    if (match) return match[1].trim()
  } catch {}
  return ''
}

export const anthropic = new Anthropic({ apiKey: resolveApiKey() })
