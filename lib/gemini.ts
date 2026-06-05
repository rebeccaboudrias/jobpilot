import { GoogleGenerativeAI } from '@google/generative-ai'
import fs from 'fs'
import path from 'path'

function resolveApiKey(): string {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY
  try {
    const content = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf8')
    const match = content.match(/^GEMINI_API_KEY=(.+)$/m)
    if (match) return match[1].trim()
  } catch {}
  return ''
}

const genAI = new GoogleGenerativeAI(resolveApiKey())

export const gemini = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

export async function generateText(prompt: string): Promise<string> {
  const result = await gemini.generateContent(prompt)
  return result.response.text()
}

export async function generateJSON<T>(prompt: string): Promise<T> {
  const text = await generateText(prompt)
  const cleaned = text.replace(/```json\n?|\n?```/g, '').trim()
  return JSON.parse(cleaned) as T
}
