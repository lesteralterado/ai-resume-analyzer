import { NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization")

  if (!authHeader) {
    return NextResponse.json({ error: "No token" }, { status: 401 })
  }

  const token = authHeader.split(" ")[1]

  const decoded = verifyToken(token)

  if (!decoded) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 })
  }

  return NextResponse.json({ message: "You are authenticated", decoded })
}
