import { executeQuery } from "../connection"

export interface User {
  id: number
  username: string
  email: string
  password?: string
  role: "student" | "teacher" | "admin"
  status: "active" | "inactive" | "banned"
  created_at: string
  updated_at: string
  last_login?: string
  login_count: number
}

export interface CreateUserData {
  username: string
  email: string
  password: string
  role?: string
  status?: string
}

export interface UserFilters {
  search?: string
  status?: string
  role?: string
  page?: number
  limit?: number
}

export class UserModel {
  // 创建用户 (明文密码存储)
  static async create(data: CreateUserData): Promise<User> {
    const { username, email, password, role = "student", status = "active" } = data

    console.log("创建用户:", { username, email, role })

    // 检查用户是否已存在
    const existingUser = await this.findByEmailOrUsername(email, username)
    if (existingUser) {
      throw new Error("用户名或邮箱已存在")
    }

    // 直接存储明文密码
    const result = await executeQuery<any>(
      `INSERT INTO users (username, email, password, role, status, created_at, updated_at, login_count) 
       VALUES (?, ?, ?, ?, ?, NOW(), NOW(), 0)`,
      [username, email, password, role, status],
    )

    console.log("用户创建成功，ID:", result.insertId)

    // 返回新创建的用户
    return await this.findById(result.insertId)
  }

  // 根据ID查找用户
  static async findById(id: number): Promise<User | null> {
    const users = await executeQuery<User[]>(
      "SELECT id, username, email, role, status, created_at, updated_at, last_login, login_count FROM users WHERE id = ?",
      [id],
    )
    return users[0] || null
  }

  // 根据用户名查找用户
  static async findByUsername(username: string): Promise<User | null> {
    const users = await executeQuery<User[]>(
      "SELECT id, username, email, role, status, created_at, updated_at, last_login, login_count FROM users WHERE username = ?",
      [username],
    )
    return users[0] || null
  }

  // 根据邮箱查找用户
  static async findByEmail(email: string): Promise<User | null> {
    const users = await executeQuery<User[]>(
      "SELECT id, username, email, role, status, created_at, updated_at, last_login, login_count FROM users WHERE email = ?",
      [email],
    )
    return users[0] || null
  }

  // 根据邮箱或用户名查找用户 (包含密码)
  static async findByEmailOrUsername(email: string, username?: string): Promise<User | null> {
    const query = username
      ? "SELECT * FROM users WHERE email = ? OR username = ?"
      : "SELECT * FROM users WHERE email = ? OR username = ?"
    const params = username ? [email, username] : [email, email]

    const users = await executeQuery<User[]>(query, params)
    return users[0] || null
  }

  // 验证用户登录 (明文密码比较) - 支持邮箱或用户名登录
  static async validateLogin(emailOrUsername: string, password: string): Promise<User | null> {
    console.log("验证登录:", { emailOrUsername })

    const user = await executeQuery<User[]>(
      "SELECT * FROM users WHERE (email = ? OR username = ?) AND status = 'active'",
      [emailOrUsername, emailOrUsername],
    )

    if (!user[0]) {
      console.log("用户不存在或已禁用")
      return null
    }

    console.log("找到用户:", { id: user[0].id, username: user[0].username, role: user[0].role })

    // 直接比较明文密码
    if (user[0].password !== password) {
      console.log("密码不匹配")
      return null
    }

    console.log("密码验证成功")

    // 更新登录信息
    await this.updateLastLogin(user[0].id)

    // 返回用户信息（不包含密码）
    const { password: _, ...userWithoutPassword } = user[0]
    return userWithoutPassword as User
  }

  // 更新最后登录时间
  static async updateLastLogin(userId: number): Promise<void> {
    try {
      await executeQuery(
        "UPDATE users SET last_login = NOW(), login_count = login_count + 1, updated_at = NOW() WHERE id = ?",
        [userId],
      )
      console.log("更新登录信息成功:", userId)
    } catch (error) {
      console.error("更新登录信息失败:", error)
    }
  }

  // 获取用户列表（带分页和筛选）
  static async getList(filters: UserFilters = {}) {
    const { search = "", status = "all", role = "all", page = 1, limit = 10 } = filters

    // 构建查询条件
    const whereConditions = []
    const queryParams = []

    if (search) {
      whereConditions.push("(username LIKE ? OR email LIKE ?)")
      queryParams.push(`%${search}%`, `%${search}%`)
    }

    if (status !== "all") {
      whereConditions.push("status = ?")
      queryParams.push(status)
    }

    if (role !== "all") {
      whereConditions.push("role = ?")
      queryParams.push(role)
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : ""

    // 获取总数
    const countResult = await executeQuery<any[]>(`SELECT COUNT(*) as total FROM users ${whereClause}`, queryParams)
    const total = countResult[0]?.total || 0

    // 获取用户列表
    const offset = (page - 1) * limit
    const users = await executeQuery<User[]>(
      `SELECT id, username, email, role, status, created_at, updated_at, last_login, login_count 
       FROM users ${whereClause} 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset],
    )

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    }
  }

  // 更新用户状态
  static async updateStatus(userId: number, status: string): Promise<void> {
    await executeQuery("UPDATE users SET status = ?, updated_at = NOW() WHERE id = ?", [status, userId])
  }

  // 更新用户密码 (明文存储)
  static async updatePassword(userId: number, newPassword: string): Promise<void> {
    await executeQuery("UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?", [newPassword, userId])
  }

  // 删除用户
  static async delete(userId: number): Promise<void> {
    await executeQuery("DELETE FROM users WHERE id = ?", [userId])
  }

  // 获取用户统计信息
  static async getStats() {
    const stats = await executeQuery<any[]>(`
      SELECT 
        COUNT(*) as totalUsers,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as activeUsers,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactiveUsers,
        SUM(CASE WHEN status = 'banned' THEN 1 ELSE 0 END) as bannedUsers,
        SUM(CASE WHEN role = 'teacher' THEN 1 ELSE 0 END) as totalTeachers,
        SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as totalStudents,
        SUM(CASE WHEN DATE(created_at) >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) as newUsersThisMonth
      FROM users
    `)

    const mostActiveUser = await executeQuery<any[]>(`
      SELECT id, username, login_count
      FROM users 
      WHERE role != 'admin'
      ORDER BY login_count DESC 
      LIMIT 1
    `)

    const recentRegistrations = await executeQuery<any[]>(`
      SELECT id, username, email, created_at
      FROM users 
      ORDER BY created_at DESC 
      LIMIT 5
    `)

    return {
      ...stats[0],
      mostActiveUser: mostActiveUser[0] || null,
      recentRegistrations,
    }
  }

  // 根据用户名和密码直接验证 (用于快速登录测试)
  static async quickLogin(username: string, password: string): Promise<User | null> {
    const users = await executeQuery<User[]>(
      "SELECT * FROM users WHERE username = ? AND password = ? AND status = 'active'",
      [username, password],
    )

    if (!users[0]) {
      return null
    }

    // 更新登录信息
    await this.updateLastLogin(users[0].id)

    // 返回用户信息（不包含密码）
    const { password: _, ...userWithoutPassword } = users[0]
    return userWithoutPassword as User
  }
}
