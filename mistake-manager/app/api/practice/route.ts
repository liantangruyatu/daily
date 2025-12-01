import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const { mistakeId, isCorrect, timeSpent } = await request.json()

    // 记录练习
    await query("INSERT INTO practice_records (mistake_id, is_correct, time_spent) VALUES (?, ?, ?)", [
      mistakeId,
      isCorrect,
      timeSpent,
    ])

    // 更新错题的掌握度和练习次数
    const practiceCount = await query("SELECT COUNT(*) as count FROM practice_records WHERE mistake_id = ?", [
      mistakeId,
    ])

    const correctCount = await query(
      "SELECT COUNT(*) as count FROM practice_records WHERE mistake_id = ? AND is_correct = true",
      [mistakeId],
    )

    const totalCount = (practiceCount as any)[0].count
    const correctTotal = (correctCount as any)[0].count
    const masteryLevel = Math.round((correctTotal / totalCount) * 100)

    await query("UPDATE mistakes SET practice_count = ?, mastery_level = ?, last_practiced = NOW() WHERE id = ?", [
      totalCount,
      masteryLevel,
      mistakeId,
    ])

    return NextResponse.json({ success: true, masteryLevel })
  } catch (error) {
    return NextResponse.json({ error: "Failed to record practice" }, { status: 500 })
  }
}
