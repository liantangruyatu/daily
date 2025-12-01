// 简化的认证系统 - 基于Session而不是JWT
import { cookies } from "next/headers"

export interface User {
  id: number
  username: string
  email: string
  role: string
  status: string
}

export interface AuthSession {
  user: User
  loginTime: number
  expiresAt: number
}

// 内存中的会话存储（生产环境应该使用Redis或数据库）
const sessions = new Map<string, AuthSession>()

export class SimpleAuth {
  // 生成会话ID
  static generateSessionId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36)
  }

  // 创建会话
  static createSession(user: User): string {
    const sessionId = this.generateSessionId()
    const session: AuthSession = {
      user,
      loginTime: Date.now(),
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7天
    }

    sessions.set(sessionId, session)
    console.log("创建会话:", { sessionId, username: user.username, role: user.role })
    return sessionId
  }

  // 验证会话
  static validateSession(sessionId: string): User | null {
    const session = sessions.get(sessionId)

    if (!session) {
      console.log("会话不存在:", sessionId)
      return null
    }

    if (Date.now() > session.expiresAt) {
      console.log("会话已过期:", sessionId)
      sessions.delete(sessionId)
      return null
    }

    console.log("会话验证成功:", { sessionId, username: session.user.username })
    return session.user
  }

  // 删除会话
  static destroySession(sessionId: string): void {
    sessions.delete(sessionId)
    console.log("会话已销毁:", sessionId)
  }

  // 获取当前用户（服务端）
  static async getCurrentUser(): Promise<User | null> {
    try {
      const cookieStore = cookies()
      const sessionId = cookieStore.get("session-id")?.value

      if (!sessionId) {
        return null
      }

      return this.validateSession(sessionId)
    } catch (error) {
      console.error("获取当前用户失败:", error)
      return null
    }
  }

  // 清理过期会话
  static cleanupExpiredSessions(): void {
    const now = Date.now()
    for (const [sessionId, session] of sessions.entries()) {
      if (now > session.expiresAt) {
        sessions.delete(sessionId)
      }
    }
  }
}

// 定期清理过期会话
setInterval(
  () => {
    SimpleAuth.cleanupExpiredSessions()
  },
  60 * 60 * 1000,
) // 每小时清理一次
