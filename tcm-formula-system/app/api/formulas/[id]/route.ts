import { type NextRequest, NextResponse } from "next/server"
import { FormulaService } from "@/lib/services/formula-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: "无效的ID" }, { status: 400 })
    }

    const result = await FormulaService.getById(id)
    return NextResponse.json(result)
  } catch (error) {
    console.error("获取方剂详情失败:", error)
    const errorMessage = error instanceof Error ? error.message : "服务器错误"

    if (errorMessage === "方剂不存在") {
      return NextResponse.json({ error: errorMessage }, { status: 404 })
    }

    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: "无效的ID" }, { status: 400 })
    }

    const data = await request.json()
    const formula = await FormulaService.update(id, data)

    return NextResponse.json({
      success: true,
      message: "方剂更新成功",
      formula,
    })
  } catch (error) {
    console.error("更新方剂失败:", error)
    const errorMessage = error instanceof Error ? error.message : "更新失败"
    return NextResponse.json({ error: errorMessage }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: "无效的ID" }, { status: 400 })
    }

    await FormulaService.delete(id)

    return NextResponse.json({
      success: true,
      message: "方剂删除成功",
    })
  } catch (error) {
    console.error("删除方剂失败:", error)
    const errorMessage = error instanceof Error ? error.message : "删除失败"
    return NextResponse.json({ error: errorMessage }, { status: 400 })
  }
}
