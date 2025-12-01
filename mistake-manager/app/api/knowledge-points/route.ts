import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get("courseId")

    let sql = `
      SELECT kp.*, c.name as course_name 
      FROM knowledge_points kp 
      JOIN courses c ON kp.course_id = c.id
    `
    const params: any[] = []

    if (courseId) {
      sql += " WHERE kp.course_id = ?"
      params.push(courseId)
    }

    sql += " ORDER BY kp.created_at DESC"

    const knowledgePoints = await query(sql, params)
    return NextResponse.json(knowledgePoints)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch knowledge points" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { courseId, name, description } = await request.json()
    const result = await query("INSERT INTO knowledge_points (course_id, name, description) VALUES (?, ?, ?)", [
      courseId,
      name,
      description,
    ])
    return NextResponse.json({ success: true, id: (result as any).insertId })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create knowledge point" }, { status: 500 })
  }
}
