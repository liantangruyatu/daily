import { type NextRequest, NextResponse } from "next/server"
import { HerbService } from "@/lib/services/herb-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const filters = {
      search: searchParams.get("search") || "",
      category: searchParams.get("category") || "all",
      nature: searchParams.get("nature") || "all",
    }

    const herbs = await HerbService.getAll(filters)
    return NextResponse.json(herbs)
  } catch (error) {
    console.error("获取中药材列表失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const herb = await HerbService.create(data)

    return NextResponse.json({
      success: true,
      message: "中药材创建成功",
      herb,
    })
  } catch (error) {
    console.error("创建中药材失败:", error)
    const errorMessage = error instanceof Error ? error.message : "创建失败"
    return NextResponse.json({ error: errorMessage }, { status: 400 })
  }
}
