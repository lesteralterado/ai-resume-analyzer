import { NextResponse } from "next/server"
import { writeFile } from "fs/promises"
import path from "path"
import { getUserIdFromToken } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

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

  const formData = await req.formData()
  const file = formData.get("file") as File

  if (!file) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 })
  }

  // Only allow PDF
  if (file.type !== "application/pdf") {
    return NextResponse.json({ error: "Only PDF allowed" }, { status: 400 })
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  const fileName = `${Date.now()}-${file.name}`
  const filePath = path.join(process.cwd(), "public/uploads", fileName)

  await writeFile(filePath, buffer)

  const fileUrl = `/uploads/${fileName}`

  const resume = await prisma.resume.create({
    data: {
      fileUrl,
      userId
    }
  })

  return NextResponse.json({ resume })
}
