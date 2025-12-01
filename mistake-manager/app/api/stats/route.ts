import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET() {
  try {
    // 获取总错题数
    const totalMistakesResult = await query("SELECT COUNT(*) as count FROM mistakes")
    const totalMistakes = (totalMistakesResult as any)[0].count

    // 获取总练习次数
    const totalPracticesResult = await query("SELECT COUNT(*) as count FROM practice_records")
    const totalPractices = (totalPracticesResult as any)[0].count

    // 获取平均掌握度
    const avgMasteryResult = await query(
      "SELECT AVG(mastery_level) as avg_mastery FROM mistakes WHERE mastery_level > 0",
    )
    const averageMastery = Math.round((avgMasteryResult as any)[0].avg_mastery || 0)

    // 获取薄弱知识点数量（掌握度低于60%的知识点）
    const weakPointsResult = await query(`
      SELECT COUNT(DISTINCT knowledge_point_id) as count 
      FROM mistakes 
      WHERE mastery_level < 60
    `)
    const weakPoints = (weakPointsResult as any)[0].count

    return NextResponse.json({
      totalMistakes,
      totalPractices,
      averageMastery,
      weakPoints,
    })
  } catch (error) {
    console.error("Stats API error:", error)
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 })
  }
}
