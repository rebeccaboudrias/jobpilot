import Groq from 'groq-sdk'
import fs from 'fs'
import path from 'path'

const MODEL = 'llama-3.3-70b-versatile'

function resolveApiKey(): string {
  if (process.env.GROQ_API_KEY) return process.env.GROQ_API_KEY
  try {
    const content = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf8')
    const match = content.match(/^GROQ_API_KEY=(.+)$/m)
    if (match) return match[1].trim()
  } catch {}
  return ''
}

const groq = new Groq({ apiKey: resolveApiKey() })

export async function generateText(prompt: string): Promise<string> {
  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: 'user', content: prompt }],
  })
  return completion.choices[0]?.message?.content ?? ''
}

export async function generateJSON<T>(prompt: string): Promise<T> {
  const text = await generateText(prompt)
  const cleaned = text.replace(/```json\n?|\n?```/g, '').trim()
  return JSON.parse(cleaned) as T
}
