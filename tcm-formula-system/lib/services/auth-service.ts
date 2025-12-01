import { UserModel } from "@/lib/database/models/user"
import { generateToken } from "@/lib/auth/jwt"

export interface LoginCredentials {
  username: string
  password: string
}

export interface LoginResult {
  success: boolean
  user?: {
    id: number
    username: string
    email: string
    role: string
  }
  token?: string
  message?: string
}

export interface RegisterData {
  username: string
  email: string
  password: string
  role?: string
}

export class AuthService {
  /**
   * 用户登录 - 使用明文密码验证
   */
  static async login(credentials: LoginCredentials): Promise<LoginResult> {
    try {
      const { username, password } = credentials

      console.log("尝试登录用户:", username)

      // 验证用户存在且状态为活跃
      const user = await UserModel.validateLogin(username, password)
      if (!user) {
        console.log("用户不存在或密码错误:", username)
        return {
          success: false,
          message: "用户名或密码错误",
        }
      }

      console.log("用户登录成功:", { id: user.id, username: user.username, role: user.role })

      // 生成JWT token
      const token = generateToken({
        userId: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      })

      console.log("生成JWT token成功")

      // 更新最后登录时间
      try {
        await UserModel.updateLastLogin(user.id)
      } catch (updateError) {
        console.warn("更新最后登录时间失败:", updateError)
        // 不影响登录流程
      }

      return {
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        token,
        message: "登录成功",
      }
    } catch (error) {
      console.error("登录服务错误:", error)
      return {
        success: false,
        message: "登录服务暂时不可用，请稍后重试",
      }
    }
  }

  /**
   * 用户注册 - 使用明文密码存储
   */
  static async register(userData: RegisterData): Promise<LoginResult> {
    try {
      const { username, email, password, role = "student" } = userData

      console.log("尝试注册用户:", { username, email, role })

      // 检查用户名是否已存在
      const existingUser = await UserModel.findByUsername(username)
      if (existingUser) {
        return {
          success: false,
          message: "用户名已存在",
        }
      }

      // 检查邮箱是否已存在
      const existingEmail = await UserModel.findByEmail(email)
      if (existingEmail) {
        return {
          success: false,
          message: "邮箱已被注册",
        }
      }

      // 创建用户 - 明文密码存储
      const newUser = await UserModel.create({
        username,
        email,
        password, // 明文存储
        role,
        status: "active",
      })

      console.log("用户注册成功:", { id: newUser.id, username: newUser.username })

      // 生成JWT token
      const token = generateToken({
        userId: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      })

      return {
        success: true,
        user: {
          id: newUser.id,
          username: newUser.username,
          email: newUser.email,
          role: newUser.role,
        },
        token,
        message: "注册成功",
      }
    } catch (error) {
      console.error("注册服务错误:", error)
      return {
        success: false,
        message: "注册服务暂时不可用，请稍后重试",
      }
    }
  }

  /**
   * 验证token
   */
  static async verifyToken(token: string): Promise<LoginResult> {
    try {
      const { verifyToken } = await import("@/lib/auth/jwt")
      const payload = verifyToken(token)

      // 验证用户是否仍然存在且活跃
      const user = await UserModel.findById(payload.userId)
      if (!user || user.status !== "active") {
        return {
          success: false,
          message: "用户不存在或已被禁用",
        }
      }

      return {
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        message: "Token验证成功",
      }
    } catch (error) {
      console.error("Token验证失败:", error)
      return {
        success: false,
        message: "Token无效或已过期",
      }
    }
  }

  /**
   * 快速登录 - 用于开发测试
   */
  static async quickLogin(username: string, password: string): Promise<LoginResult> {
    try {
      console.log("快速登录尝试:", username)

      // 直接验证用户名和密码
      const user = await UserModel.quickLogin(username, password)
      if (!user) {
        return {
          success: false,
          message: "用户名或密码错误",
        }
      }

      // 生成JWT token
      const token = generateToken({
        userId: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      })

      return {
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        token,
        message: "快速登录成功",
      }
    } catch (error) {
      console.error("快速登录错误:", error)
      return {
        success: false,
        message: "快速登录失败",
      }
    }
  }

  /**
   * 用户登出
   */
  static async logout(): Promise<{ success: boolean; message: string }> {
    // 客户端负责清除token
    return {
      success: true,
      message: "登出成功",
    }
  }

  /**
   * 修改密码 - 明文存储
   */
  static async changePassword(
    userId: number,
    oldPassword: string,
    newPassword: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      // 获取用户当前密码
      const user = await UserModel.findById(userId)
      if (!user) {
        return {
          success: false,
          message: "用户不存在",
        }
      }

      // 验证旧密码
      if (user.password !== oldPassword) {
        return {
          success: false,
          message: "原密码错误",
        }
      }

      // 更新密码
      await UserModel.updatePassword(userId, newPassword)

      return {
        success: true,
        message: "密码修改成功",
      }
    } catch (error) {
      console.error("修改密码错误:", error)
      return {
        success: false,
        message: "密码修改失败",
      }
    }
  }
}
