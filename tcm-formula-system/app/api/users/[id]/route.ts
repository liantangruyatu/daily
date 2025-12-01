import { type NextRequest, NextResponse } from "next/server"
import { UserModel } from "@/lib/database/models/user"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: "无效的ID" }, { status: 400 })
    }

    const user = await UserModel.findById(id)

    // 返回用户详情（暂时返回基本信息，后续可以添加收藏、学习记录等）
    const userDetail = {
      user,
      favorites: [],
      customFormulas: [],
      learningRecords: [],
      activityLogs: [],
    }

    return NextResponse.json(userDetail)
  } catch (error) {
    console.error("获取用户详情失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: "无效的ID" }, { status: 400 })
    }

    const { status } = await request.json()
    await UserModel.updateStatus(id, status)

    return NextResponse.json({
      success: true,
      message: "用户状态更新成功",
    })
  } catch (error) {
    console.error("更新用户失败:", error)
    return NextResponse.json({ error: "更新失败" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: "无效的ID" }, { status: 400 })
    }

    await UserModel.delete(id)

    return NextResponse.json({
      success: true,
      message: "用户删除成功",
    })
  } catch (error) {
    console.error("删除用户失败:", error)
    return NextResponse.json({ error: "删除失败" }, { status: 500 })
  }
}
