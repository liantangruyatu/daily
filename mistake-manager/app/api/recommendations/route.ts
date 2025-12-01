import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const mistakeId = searchParams.get("mistakeId")

    if (!mistakeId) {
      return NextResponse.json({ error: "Mistake ID is required" }, { status: 400 })
    }

    // 获取当前错题的信息
    const currentMistake = await query(
      `
      SELECT knowledge_point_id, difficulty_level, course_id 
      FROM mistakes 
      WHERE id = ?
    `,
      [mistakeId],
    )

    if (!currentMistake || (currentMistake as any).length === 0) {
      return NextResponse.json({ error: "Mistake not found" }, { status: 404 })
    }

    const mistake = (currentMistake as any)[0]

    // 推荐相似题目（更智能的算法）
    const recommendations = await query(
      `
  SELECT 
    m.*,
    c.name as course_name,
    kp.name as knowledge_point_name,
    CASE 
      WHEN m.knowledge_point_id = ? THEN 3
      WHEN m.course_id = ? AND m.difficulty_level = ? THEN 2
      WHEN m.course_id = ? THEN 1
      ELSE 0
    END as relevance_score
  FROM mistakes m
  JOIN courses c ON m.course_id = c.id
  JOIN knowledge_points kp ON m.knowledge_point_id = kp.id
  WHERE m.id != ? 
    AND (
      m.knowledge_point_id = ? 
      OR (m.course_id = ? AND m.difficulty_level = ?)
      OR m.course_id = ?
    )
    AND m.mastery_level < 80
  ORDER BY 
    relevance_score DESC,
    m.mastery_level ASC,
    m.practice_count ASC,
    RAND()
  LIMIT 8
`,
      [
        mistake.knowledge_point_id, // 同知识点权重最高
        mistake.course_id,
        mistake.difficulty_level, // 同课程同难度权重中等
        mistake.course_id, // 同课程权重较低
        mistakeId, // 排除当前题目
        mistake.knowledge_point_id, // 筛选条件
        mistake.course_id,
        mistake.difficulty_level, // 筛选条件
        mistake.course_id, // 筛选条件
      ],
    )

    return NextResponse.json(recommendations)
  } catch (error) {
    console.error("Recommendations API error:", error)
    return NextResponse.json({ error: "Failed to fetch recommendations" }, { status: 500 })
  }
}
