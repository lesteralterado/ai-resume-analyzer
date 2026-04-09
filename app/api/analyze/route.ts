import { NextResponse } from "next/server"
import { getUserIdFromToken } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { extractResumeText } from "@/lib/pdfExtractor"
import { analyzeResume } from "@/lib/analyzer"

export async function POST(req: Request) {
  const authHeader = req.headers.get("authorization")

  if (!authHeader) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const token = authHeader.split(" ")[1]
  const userId = getUserIdFromToken(token)

  if (!userId) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 })
  }

  try {
    const { resumeId } = await req.json()

    if (!resumeId) {
      return NextResponse.json({ error: "Resume ID required" }, { status: 400 })
    }

    // Fetch the resume from database
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    })

    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 })
    }

    // Verify ownership
    if (resume.userId !== userId) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 })
    }

    // Extract text from PDF
    const resumeText = await extractResumeText(resume.fileUrl)

    if (!resumeText || resumeText.trim().length === 0) {
      return NextResponse.json({ error: "Could not extract text from PDF" }, { status: 400 })
    }

    // Analyze with Claude
    const analysis = await analyzeResume(resumeText)

    // Save analysis result to database
    const updatedResume = await prisma.resume.update({
      where: { id: resumeId },
      data: {
        analysisResult: analysis as any,
      },
    })

    return NextResponse.json({ 
      success: true, 
      analysis,
      resume: updatedResume 
    })

  } catch (error) {
    console.error("Analysis error:", error)
    return NextResponse.json(
      { error: "Failed to analyze resume" },
      { status: 500 }
    )
  }
}

// GET endpoint to fetch existing analysis
export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization")

  if (!authHeader) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const token = authHeader.split(" ")[1]
  const userId = getUserIdFromToken(token)

  if (!userId) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(req.url)
    const resumeId = searchParams.get("resumeId")

    if (!resumeId) {
      return NextResponse.json({ error: "Resume ID required" }, { status: 400 })
    }

    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    })

    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 })
    }

    if (resume.userId !== userId) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 })
    }

    return NextResponse.json({ 
      resume,
      analysis: resume.analysisResult 
    })

  } catch (error) {
    console.error("Fetch error:", error)
    return NextResponse.json(
      { error: "Failed to fetch resume" },
      { status: 500 }
    )
  }
}
