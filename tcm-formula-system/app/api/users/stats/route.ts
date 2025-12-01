import { NextResponse } from "next/server"
import { UserModel } from "@/lib/database/models/user"

export async function GET() {
  try {
    const stats = await UserModel.getStats()
    return NextResponse.json(stats)
  } catch (error) {
    console.error("获取用户统计失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}
