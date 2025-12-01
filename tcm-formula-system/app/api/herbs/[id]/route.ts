import { type NextRequest, NextResponse } from "next/server"
import { HerbService } from "@/lib/services/herb-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: "无效的ID" }, { status: 400 })
    }

    const result = await HerbService.getById(id)
    return NextResponse.json(result)
  } catch (error) {
    console.error("获取中药材详情失败:", error)
    const errorMessage = error instanceof Error ? error.message : "服务器错误"

    if (errorMessage === "中药材不存在") {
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
    const herb = await HerbService.update(id, data)

    return NextResponse.json({
      success: true,
      message: "中药材更新成功",
      herb,
    })
  } catch (error) {
    console.error("更新中药材失败:", error)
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

    await HerbService.delete(id)

    return NextResponse.json({
      success: true,
      message: "中药材删除成功",
    })
  } catch (error) {
    console.error("删除中药材失败:", error)
    const errorMessage = error instanceof Error ? error.message : "删除失败"
    return NextResponse.json({ error: errorMessage }, { status: 400 })
  }
}
