import { type NextRequest, NextResponse } from "next/server"
import { verifyToken, getUserById } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    // 获取token
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "") || request.cookies.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "未提供认证token" }, { status: 401 })
    }

    // 管理员token特殊处理
    if (token === "admin-token") {
      return NextResponse.json({
        user: {
          id: "admin",
          username: "管理员",
          email: "admin@tcm.com",
          role: "admin",
          status: "active",
        },
      })
    }

    // 验证token
    const decoded = verifyToken(token)

    // 获取最新用户信息
    const user = await getUserById(decoded.userId)

    return NextResponse.json({ user })
  } catch (error) {
    console.error("Token验证失败:", error)
    return NextResponse.json({ error: "Token无效或已过期" }, { status: 401 })
  }
}
