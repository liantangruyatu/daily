import { type NextRequest, NextResponse } from "next/server"
import { CustomFormulaModel } from "@/lib/database/models/custom-formula"
import { verifyToken } from "@/lib/auth/jwt"

export async function POST(request: NextRequest) {
  try {
    // 验证用户身份
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "未授权访问" }, { status: 401 })
    }

    const payload = verifyToken(token)
    const { name, description, compositions, aiEvaluation } = await request.json()

    // 创建自定义方剂
    const customFormula = await CustomFormulaModel.create({
      user_id: payload.userId,
      name,
      description,
      compositions,
      ai_evaluation: aiEvaluation,
      evaluation_score: aiEvaluation?.score,
    })

    return NextResponse.json({
      success: true,
      message: "方剂保存成功",
      customFormula,
    })
  } catch (error) {
    console.error("保存方剂失败:", error)
    const errorMessage = error instanceof Error ? error.message : "保存失败"
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    // 验证用户身份
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "未授权访问" }, { status: 401 })
    }

    const payload = verifyToken(token)
    const customFormulas = await CustomFormulaModel.getUserFormulas(payload.userId)

    return NextResponse.json(customFormulas)
  } catch (error) {
    console.error("获取自定义方剂失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}
