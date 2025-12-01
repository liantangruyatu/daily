import { type NextRequest, NextResponse } from "next/server"
import { FormulaService } from "@/lib/services/formula-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const filters = {
      search: searchParams.get("search") || "",
      category: searchParams.get("category") || "all",
    }

    const formulas = await FormulaService.getAll(filters)
    return NextResponse.json(formulas)
  } catch (error) {
    console.error("获取方剂列表失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const formula = await FormulaService.create(data)

    return NextResponse.json({
      success: true,
      message: "方剂创建成功",
      formula,
    })
  } catch (error) {
    console.error("创建方剂失败:", error)
    const errorMessage = error instanceof Error ? error.message : "创建失败"
    return NextResponse.json({ error: errorMessage }, { status: 400 })
  }
}
