import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const days = Number.parseInt(searchParams.get("days") || "7")

    // 获取最近N天的练习统计
    const dailyStats = await query(
      `
      SELECT 
        DATE(practiced_at) as practice_date,
        COUNT(*) as total_practices,
        SUM(CASE WHEN is_correct THEN 1 ELSE 0 END) as correct_count,
        AVG(CASE WHEN is_correct THEN 100 ELSE 0 END) as accuracy_rate,
        AVG(time_spent) as avg_time_spent
      FROM practice_records
      WHERE practiced_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY DATE(practiced_at)
      ORDER BY practice_date DESC
    `,
      [days],
    )

    // 获取知识点练习统计
    const knowledgePointStats = await query(
      `
      SELECT 
        kp.name as knowledge_point_name,
        c.name as course_name,
        COUNT(pr.id) as practice_count,
        AVG(CASE WHEN pr.is_correct THEN 100 ELSE 0 END) as accuracy_rate,
        AVG(m.mastery_level) as avg_mastery
      FROM practice_records pr
      JOIN mistakes m ON pr.mistake_id = m.id
      JOIN knowledge_points kp ON m.knowledge_point_id = kp.id
      JOIN courses c ON m.course_id = c.id
      WHERE pr.practiced_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY kp.id, kp.name, c.name
      ORDER BY practice_count DESC
      LIMIT 10
    `,
      [days],
    )

    // 获取难度分布统计
    const difficultyStats = await query(
      `
      SELECT 
        m.difficulty_level,
        COUNT(pr.id) as practice_count,
        AVG(CASE WHEN pr.is_correct THEN 100 ELSE 0 END) as accuracy_rate
      FROM practice_records pr
      JOIN mistakes m ON pr.mistake_id = m.id
      WHERE pr.practiced_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY m.difficulty_level
      ORDER BY 
        CASE m.difficulty_level 
          WHEN 'easy' THEN 1 
          WHEN 'medium' THEN 2 
          WHEN 'hard' THEN 3 
        END
    `,
      [days],
    )

    return NextResponse.json({
      dailyStats: dailyStats.map((item: any) => ({
        ...item,
        accuracy_rate: Math.round(item.accuracy_rate || 0),
        avg_time_spent: Math.round(item.avg_time_spent || 0),
      })),
      knowledgePointStats: knowledgePointStats.map((item: any) => ({
        ...item,
        accuracy_rate: Math.round(item.accuracy_rate || 0),
        avg_mastery: Math.round(item.avg_mastery || 0),
      })),
      difficultyStats: difficultyStats.map((item: any) => ({
        ...item,
        accuracy_rate: Math.round(item.accuracy_rate || 0),
      })),
    })
  } catch (error) {
    console.error("Practice stats API error:", error)
    return NextResponse.json({ error: "Failed to fetch practice stats" }, { status: 500 })
  }
}
