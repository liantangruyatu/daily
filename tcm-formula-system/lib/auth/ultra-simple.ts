// 超简化认证系统 - 只使用localStorage和API验证
export interface User {
  id: number
  username: string
  email: string
  role: string
}

export class UltraSimpleAuth {
  // 客户端：保存用户信息
  static saveUser(user: User): void {
    localStorage.setItem("tcm_user", JSON.stringify(user))
    localStorage.setItem("tcm_logged_in", "true")
    console.log("✅ 用户信息已保存:", user)
  }

  // 客户端：获取用户信息
  static getUser(): User | null {
    try {
      const userStr = localStorage.getItem("tcm_user")
      const isLoggedIn = localStorage.getItem("tcm_logged_in")

      if (!userStr || !isLoggedIn) {
        return null
      }

      const user = JSON.parse(userStr)
      console.log("📖 获取用户信息:", user)
      return user
    } catch (error) {
      console.error("❌ 获取用户信息失败:", error)
      this.clearUser()
      return null
    }
  }

  // 客户端：清除用户信息
  static clearUser(): void {
    localStorage.removeItem("tcm_user")
    localStorage.removeItem("tcm_logged_in")
    console.log("🗑️ 用户信息已清除")
  }

  // 客户端：检查是否已登录
  static isLoggedIn(): boolean {
    return localStorage.getItem("tcm_logged_in") === "true"
  }

  // 客户端：检查是否是管理员
  static isAdmin(): boolean {
    const user = this.getUser()
    return user?.role === "admin"
  }
}
