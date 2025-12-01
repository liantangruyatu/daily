import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    console.log("用户登出")

    const response = NextResponse.json({
      success: true,
      message: "登出成功",
    })

    // 清除所有认证Cookie
    response.cookies.delete("tcm_auth")
    response.cookies.delete("tcm_user_role")

    return response
  } catch (error) {
    console.error("登出API错误:", error)
    return NextResponse.json(
      {
        success: false,
        error: "登出失败",
      },
      { status: 500 },
    )
  }
}
