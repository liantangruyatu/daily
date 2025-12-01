import { type NextRequest, NextResponse } from "next/server"
import { executeQuery } from "@/lib/database/connection"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const filters = {
      page: Number.parseInt(searchParams.get("page") || "1"),
      limit: Number.parseInt(searchParams.get("limit") || "10"),
      search: searchParams.get("search") || "",
      status: searchParams.get("status") || "all",
      role: searchParams.get("role") || "all",
    }

    console.log("📊 获取用户列表:", filters)

    // 构建查询条件
    let whereClause = "WHERE 1=1"
    const queryParams: any[] = []

    if (filters.search) {
      whereClause += " AND (username LIKE ? OR email LIKE ?)"
      queryParams.push(`%${filters.search}%`, `%${filters.search}%`)
    }

    if (filters.status !== "all") {
      whereClause += " AND status = ?"
      queryParams.push(filters.status)
    }

    if (filters.role !== "all") {
      whereClause += " AND role = ?"
      queryParams.push(filters.role)
    }

    // 计算总数
    const countSql = `SELECT COUNT(*) as total FROM users ${whereClause}`
    const countResult = await executeQuery<{ total: number }[]>(countSql, queryParams)
    const total = countResult[0]?.total || 0

    // 获取用户列表
    const offset = (filters.page - 1) * filters.limit
    const listSql = `
      SELECT id, username, email, role, status, created_at, last_login_at, login_count
      FROM users 
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `
    const users = await executeQuery<any[]>(listSql, [...queryParams, filters.limit, offset])

    const result = {
      users,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        pages: Math.ceil(total / filters.limit),
      },
    }

    console.log("✅ 用户列表获取成功:", { total, count: users.length })
    return NextResponse.json(result)
  } catch (error) {
    console.error("💥 获取用户列表失败:", error)
    return NextResponse.json({ error: "服务器错误" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const userData = await request.json()
    console.log("👤 创建用户:", userData)

    // 基本验证
    if (!userData.username || !userData.email || !userData.password) {
      return NextResponse.json({ error: "用户名、邮箱和密码不能为空" }, { status: 400 })
    }

    // 检查用户名和邮箱是否已存在
    const existingUser = await executeQuery<any[]>("SELECT id FROM users WHERE username = ? OR email = ?", [
      userData.username,
      userData.email,
    ])

    if (existingUser.length > 0) {
      return NextResponse.json({ error: "用户名或邮箱已存在" }, { status: 400 })
    }

    // 插入新用户
    const insertSql = `
      INSERT INTO users (username, email, password, role, status, created_at)
      VALUES (?, ?, ?, ?, 'active', NOW())
    `

    const result = await executeQuery<any>(insertSql, [
      userData.username,
      userData.email,
      userData.password, // 明文密码
      userData.role || "student",
    ])

    const newUser = {
      id: (result as any).insertId,
      username: userData.username,
      email: userData.email,
      role: userData.role || "student",
      status: "active",
    }

    console.log("✅ 用户创建成功:", newUser)

    return NextResponse.json({
      success: true,
      message: "用户创建成功",
      user: newUser,
    })
  } catch (error) {
    console.error("💥 创建用户失败:", error)
    return NextResponse.json({ error: "创建失败" }, { status: 500 })
  }
}
