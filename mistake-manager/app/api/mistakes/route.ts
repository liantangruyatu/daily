import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const courseId = searchParams.get("courseId")
    const knowledgePointId = searchParams.get("knowledgePointId")

    let sql = `
      SELECT m.*, c.name as course_name, kp.name as knowledge_point_name
      FROM mistakes m
      JOIN courses c ON m.course_id = c.id
      JOIN knowledge_points kp ON m.knowledge_point_id = kp.id
    `
    const params: any[] = []
    const conditions: string[] = []

    if (courseId) {
      conditions.push("m.course_id = ?")
      params.push(courseId)
    }

    if (knowledgePointId) {
      conditions.push("m.knowledge_point_id = ?")
      params.push(knowledgePointId)
    }

    if (conditions.length > 0) {
      sql += " WHERE " + conditions.join(" AND ")
    }

    sql += " ORDER BY m.created_at DESC"

    const mistakes = await query(sql, params)
    return NextResponse.json(mistakes)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch mistakes" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { courseId, knowledgePointId, question, correctAnswer, myAnswer, explanation, difficultyLevel } =
      await request.json()
    const result = await query(
      "INSERT INTO mistakes (course_id, knowledge_point_id, question, correct_answer, my_answer, explanation, difficulty_level) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [courseId, knowledgePointId, question, correctAnswer, myAnswer, explanation, difficultyLevel],
    )
    return NextResponse.json({ success: true, id: (result as any).insertId })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create mistake" }, { status: 500 })
  }
}
