import fs from "fs/promises"
import path from "path"
import { PDFParse } from "pdf-parse"

async function extractTextFromPDF(filePath: string): Promise<string> {
  const pdfBuffer = await fs.readFile(filePath)
  const parser = new PDFParse({ data: pdfBuffer })
  const result = await parser.getText()
  
  return result.text
}

export async function extractResumeText(fileUrl: string): Promise<string> {
  // fileUrl is like "/uploads/filename.pdf"
  // We need to get the full path
  const fileName = fileUrl.replace("/uploads/", "")
  const fullPath = path.join(process.cwd(), "public/uploads", fileName)
  
  // Check if file exists
  try {
    await fs.access(fullPath)
  } catch {
    throw new Error("File not found")
  }
  
  const fileBuffer = await fs.readFile(fullPath)
  
  // Check if it's a PDF (starts with %PDF)
  const isPdf = fileBuffer[0] === 0x25 && fileBuffer[1] === 0x50 // %P
  
  if (!isPdf) {
    // Try to read as text
    return fileBuffer.toString("utf-8")
  }
  
  // For PDFs, use pdf-parse
  return extractTextFromPDF(fullPath)
}
