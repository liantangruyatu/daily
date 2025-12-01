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
    const avgMasteryResult = await query("SELECT AVG(mastery_level) as avg_mastery FROM mistakes")
    const averageMastery = Math.round((avgMasteryResult as any)[0].avg_mastery || 0)

    // 获取课程统计
    const courseStats = await query(`
      SELECT 
        c.name as course_name,
        COUNT(m.id) as mistake_count,
        AVG(m.mastery_level) as avg_mastery
      FROM courses c
      LEFT JOIN mistakes m ON c.id = m.course_id
      GROUP BY c.id, c.name
      HAVING mistake_count > 0
      ORDER BY avg_mastery ASC
    `)

    // 获取知识点统计
    const knowledgePointStats = await query(`
      SELECT 
        kp.name as knowledge_point_name,
        c.name as course_name,
        COUNT(m.id) as mistake_count,
        AVG(m.mastery_level) as avg_mastery
      FROM knowledge_points kp
      JOIN courses c ON kp.course_id = c.id
      LEFT JOIN mistakes m ON kp.id = m.knowledge_point_id
      GROUP BY kp.id, kp.name, c.name
      HAVING mistake_count > 0
      ORDER BY avg_mastery ASC
    `)

    // 获取难度统计
    const difficultyStats = await query(`
      SELECT 
        difficulty_level,
        COUNT(*) as count,
        AVG(mastery_level) as avg_mastery
      FROM mistakes
      GROUP BY difficulty_level
      ORDER BY 
        CASE difficulty_level 
          WHEN 'easy' THEN 1 
          WHEN 'medium' THEN 2 
          WHEN 'hard' THEN 3 
        END
    `)

    // 获取最近7天的练习进度
    const recentProgress = await query(`
      SELECT 
        DATE(practiced_at) as date,
        AVG(CASE WHEN is_correct THEN 100 ELSE 0 END) as correct_rate
      FROM practice_records
      WHERE practiced_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY DATE(practiced_at)
      ORDER BY date DESC
      LIMIT 7
    `)

    // 获取薄弱知识点数量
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
      courseStats: courseStats.map((item: any) => ({
        ...item,
        avg_mastery: Math.round(item.avg_mastery || 0),
      })),
      knowledgePointStats: knowledgePointStats.map((item: any) => ({
        ...item,
        avg_mastery: Math.round(item.avg_mastery || 0),
      })),
      difficultyStats: difficultyStats.map((item: any) => ({
        ...item,
        avg_mastery: Math.round(item.avg_mastery || 0),
      })),
      recentProgress: recentProgress.map((item: any) => ({
        ...item,
        correct_rate: Math.round(item.correct_rate || 0),
      })),
    })
  } catch (error) {
    console.error("Analytics API error:", error)
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 })
  }
}
