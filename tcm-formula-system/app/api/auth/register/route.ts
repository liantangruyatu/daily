import { type NextRequest, NextResponse } from "next/server"
import { UserModel } from "@/lib/database/models/user"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, email, password, confirmPassword, role = "student" } = body

    console.log("注册尝试:", { username, email, role })

    // 基本验证
    if (!username || !email || !password) {
      return NextResponse.json(
        {
          success: false,
          error: "用户名、邮箱和密码不能为空",
        },
        { status: 400 },
      )
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        {
          success: false,
          error: "两次输入的密码不一致",
        },
        { status: 400 },
      )
    }

    if (username.length < 2 || username.length > 20) {
      return NextResponse.json(
        {
          success: false,
          error: "用户名长度必须在2-20个字符之间",
        },
        { status: 400 },
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          error: "密码长度至少6位",
        },
        { status: 400 },
      )
    }

    // 邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          error: "邮箱格式不正确",
        },
        { status: 400 },
      )
    }

    // 检查用户名是否已存在
    const existingUser = await UserModel.findByEmailOrUsername(email, username)
    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: "用户名或邮箱已存在",
        },
        { status: 400 },
      )
    }

    // 创建用户
    const newUser = await UserModel.create({
      username,
      email,
      password, // 明文密码
      role,
    })

    console.log("用户注册成功:", { id: newUser.id, username: newUser.username })

    return NextResponse.json({
      success: true,
      message: "注册成功",
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
    })
  } catch (error) {
    console.error("注册API错误:", error)
    const errorMessage = error instanceof Error ? error.message : "注册失败，请稍后重试"
    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 400 },
    )
  }
}
