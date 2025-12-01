import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    // 智能推荐算法：
    // 1. 优先推荐掌握度低的题目
    // 2. 考虑练习频率（练习少的优先）
    // 3. 考虑最后练习时间（久未练习的优先）
    // 4. 考虑错误率（经常答错的优先）

    const smartRecommendations = await query(
      `
      SELECT 
        m.*,
        c.name as course_name,
        kp.name as knowledge_point_name,
        COALESCE(pr_stats.error_rate, 100) as error_rate,
        COALESCE(pr_stats.recent_practices, 0) as recent_practices,
        DATEDIFF(NOW(), COALESCE(m.last_practiced, m.created_at)) as days_since_practice,
        -- 计算推荐分数（分数越高越推荐）
        (
          (100 - m.mastery_level) * 0.4 +  -- 掌握度权重40%
          LEAST(COALESCE(pr_stats.error_rate, 100), 100) * 0.3 +  -- 错误率权重30%
          LEAST(DATEDIFF(NOW(), COALESCE(m.last_practiced, m.created_at)), 30) * 3.33 * 0.2 +  -- 时间权重20%
          (10 - LEAST(m.practice_count, 10)) * 10 * 0.1  -- 练习次数权重10%
        ) as recommendation_score
      FROM mistakes m
      JOIN courses c ON m.course_id = c.id
      JOIN knowledge_points kp ON m.knowledge_point_id = kp.id
      LEFT JOIN (
        SELECT 
          mistake_id,
          AVG(CASE WHEN is_correct THEN 0 ELSE 100 END) as error_rate,
          COUNT(*) as recent_practices
        FROM practice_records
        WHERE practiced_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        GROUP BY mistake_id
      ) pr_stats ON m.id = pr_stats.mistake_id
      WHERE m.mastery_level < 90  -- 只推荐未完全掌握的题目
      ORDER BY recommendation_score DESC
      LIMIT ?
    `,
      [limit],
    )

    // 确保返回数组，即使查询结果为空
    const results = Array.isArray(smartRecommendations) ? smartRecommendations : []

    return NextResponse.json(
      results.map((item: any) => ({
        ...item,
        recommendation_score: Math.round(item.recommendation_score || 0),
        error_rate: Math.round(item.error_rate || 0),
      })),
    )
  } catch (error) {
    console.error("Smart practice API error:", error)
    // 返回空数组而不是错误对象
    return NextResponse.json([])
  }
}
