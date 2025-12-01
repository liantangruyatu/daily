import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// 需要认证的路径
const protectedPaths = ["/admin", "/user"]
// 管理员专用路径
const adminPaths = ["/admin"]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  console.log("🔒 中间件检查路径:", pathname)

  // 检查是否是受保护的路径
  const isProtectedPath = protectedPaths.some((path) => pathname.startsWith(path))

  if (!isProtectedPath) {
    console.log("✅ 公开路径，允许访问")
    return NextResponse.next()
  }

  console.log("🛡️ 受保护路径，检查认证")

  // 检查认证Cookie
  const isAuthenticated = request.cookies.get("tcm_auth")?.value === "true"
  const userRole = request.cookies.get("tcm_user_role")?.value

  console.log("🔍 认证状态:", { isAuthenticated, userRole })

  if (!isAuthenticated) {
    console.log("❌ 未认证，重定向到登录")
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // 检查管理员权限
  const isAdminPath = adminPaths.some((path) => pathname.startsWith(path))
  if (isAdminPath && userRole !== "admin") {
    console.log("❌ 非管理员访问管理页面，重定向到首页")
    return NextResponse.redirect(new URL("/", request.url))
  }

  console.log("✅ 认证和权限检查通过")
  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|login|$).+)"],
}
