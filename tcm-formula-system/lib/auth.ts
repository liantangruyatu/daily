import { query } from "./db"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"

export interface User {
  id: number
  username: string
  email: string
  role: string
  status: string
  created_at: string
  last_login?: string
  login_count: number
}

export interface RegisterData {
  username: string
  email: string
  password: string
  role?: string
}

// 注册用户
export async function registerUser(data: RegisterData): Promise<User> {
  const { username, email, password, role = "student" } = data

  // 检查用户名是否已存在
  const existingUser = await query("SELECT id FROM users WHERE username = ? OR email = ?", [username, email])

  if (Array.isArray(existingUser) && existingUser.length > 0) {
    throw new Error("用户名或邮箱已存在")
  }

  // 插入新用户
  const result = (await query(
    "INSERT INTO users (username, email, password, role, status, created_at) VALUES (?, ?, ?, ?, 'active', NOW())",
    [username, email, password, role],
  )) as any

  // 获取新创建的用户信息
  const newUser = (await query(
    "SELECT id, username, email, role, status, created_at, login_count FROM users WHERE id = ?",
    [result.insertId],
  )) as User[]

  if (!newUser || newUser.length === 0) {
    throw new Error("用户创建失败")
  }

  return newUser[0]
}

// 用户登录
export async function loginUser(emailOrUsername: string, password: string) {
  // 查找用户（支持邮箱或用户名登录）
  const users = (await query(
    "SELECT id, username, email, password, role, status, created_at, last_login, login_count FROM users WHERE (email = ? OR username = ?) AND status = 'active'",
    [emailOrUsername, emailOrUsername],
  )) as User[]

  if (!users || users.length === 0) {
    throw new Error("用户不存在或已被禁用")
  }

  const user = users[0] as any

  // 验证密码（明文比较）
  if (user.password !== password) {
    throw new Error("密码错误")
  }

  // 更新登录信息
  await query("UPDATE users SET last_login = NOW(), login_count = login_count + 1 WHERE id = ?", [user.id])

  // 生成JWT token
  const token = jwt.sign(
    {
      userId: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: "7d" },
  )

  // 返回用户信息（不包含密码）
  const { password: _, ...userWithoutPassword } = user

  return {
    user: userWithoutPassword,
    token,
  }
}

// 验证JWT token
export async function verifyToken(token: string) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any

    // 从数据库获取最新用户信息
    const users = (await query(
      "SELECT id, username, email, role, status FROM users WHERE id = ? AND status = 'active'",
      [decoded.userId],
    )) as User[]

    if (!users || users.length === 0) {
      throw new Error("用户不存在或已被禁用")
    }

    return users[0]
  } catch (error) {
    throw new Error("Token无效")
  }
}
