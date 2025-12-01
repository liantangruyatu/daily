import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET() {
  try {
    const courses = await query("SELECT * FROM courses ORDER BY created_at DESC")
    return NextResponse.json(courses)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { name, description } = await request.json()
    const result = await query("INSERT INTO courses (name, description) VALUES (?, ?)", [name, description])
    return NextResponse.json({ success: true, id: (result as any).insertId })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create course" }, { status: 500 })
  }
}
