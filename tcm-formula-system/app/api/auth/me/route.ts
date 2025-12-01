import { type NextRequest, NextResponse } from "next/server"
import { SimpleAuth } from "@/lib/auth/simple-auth"

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.cookies.get("session-id")?.value

    if (!sessionId) {
      return NextResponse.json({ success: false, error: "未登录" }, { status: 401 })
    }

    const user = SimpleAuth.validateSession(sessionId)

    if (!user) {
      return NextResponse.json({ success: false, error: "会话无效或已过期" }, { status: 401 })
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("获取用户信息错误:", error)
    return NextResponse.json({ success: false, error: "服务器错误" }, { status: 500 })
  }
}
