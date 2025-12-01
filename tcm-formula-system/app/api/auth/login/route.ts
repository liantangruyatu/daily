import { type NextRequest, NextResponse } from "next/server"
import { UserModel } from "@/lib/database/models/user"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, email, password } = body
    const loginIdentifier = username || email

    console.log("登录尝试:", { loginIdentifier })

    if (!loginIdentifier || !password) {
      return NextResponse.json(
        {
          success: false,
          error: "用户名和密码不能为空",
        },
        { status: 400 },
      )
    }

    // 验证用户
    const user = await UserModel.validateLogin(loginIdentifier, password)

    if (!user) {
      console.log("登录失败: 用户不存在或密码错误")
      return NextResponse.json(
        {
          success: false,
          error: "用户名或密码错误",
        },
        { status: 401 },
      )
    }

    console.log("用户验证成功:", {
      id: user.id,
      username: user.username,
      role: user.role,
    })

    // 更新最后登录时间
    try {
      await UserModel.updateLastLogin(user.id)
    } catch (error) {
      console.warn("更新登录时间失败:", error)
    }

    // 返回用户信息
    const userData = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    }

    const response = NextResponse.json({
      success: true,
      message: "登录成功",
      user: userData,
      redirectTo: user.role === "admin" ? "/admin" : "/",
    })

    // 设置简单的认证标记
    response.cookies.set("tcm_auth", "true", {
      httpOnly: false, // 允许客户端访问
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7天
      path: "/",
    })

    response.cookies.set("tcm_user_role", user.role, {
      httpOnly: false,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    })

    console.log("设置认证Cookie完成")
    return response
  } catch (error) {
    console.error("登录API错误:", error)
    return NextResponse.json(
      {
        success: false,
        error: "服务器内部错误",
      },
      { status: 500 },
    )
  }
}
