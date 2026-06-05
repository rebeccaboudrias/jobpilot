import { NextRequest, NextResponse } from 'next/server'
import { extractText } from 'unpdf'
import { generateText } from '@/lib/groq'
// eslint-disable-next-line @typescript-eslint/no-require-imports
const mammoth = require('mammoth')

async function extractPdfText(buffer: Buffer): Promise<string> {
  // Extract raw text from PDF pages
  const result = await extractText(new Uint8Array(buffer), { mergePages: false })
  const pages: string[] = Array.isArray(result.text) ? result.text : [String(result.text)]
  const raw = pages.join('\n\n')

  // Use Groq to restore formatting from the raw extraction
  return generateText(`The following is raw text extracted from a PDF resume. The extraction removed most formatting.
Restore the original structure: preserve section headings (EXPERIENCE, EDUCATION, SKILLS, etc.),
bullet points, job titles, dates, and line breaks. Output only the cleaned resume text — no commentary.

Raw extracted text:
${raw}`)
}

export async function POST(req: NextRequest) {
  const form = await req.formData()
  const file = form.get('file') as File | null
  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

  const buffer = Buffer.from(await file.arrayBuffer())

  try {
    let text = ''

    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      text = await extractPdfText(buffer)
    } else if (
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.name.endsWith('.docx')
    ) {
      const result = await mammoth.extractRawText({ buffer })
      text = result.value
    } else {
      return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 })
    }

    if (!text.trim()) {
      return NextResponse.json({ error: 'Could not extract text from file' }, { status: 422 })
    }

    return NextResponse.json({ text })
  } catch (err) {
    console.error('extract-resume-text error:', err)
    return NextResponse.json({ error: 'Failed to parse file' }, { status: 500 })
  }
}
