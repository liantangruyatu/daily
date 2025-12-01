"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { BookOpen, LogOut, User } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { UltraSimpleAuth } from "@/lib/auth/ultra-simple"

interface UserType {
  id: number
  username: string
  email: string
  role: string
}

export default function Header({ currentPage }: { currentPage?: string }) {
  const router = useRouter()
  const [user, setUser] = useState<UserType | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkUserStatus()

    // 监听存储变化
    const handleStorageChange = () => {
      checkUserStatus()
    }

    window.addEventListener("storage", handleStorageChange)

    // 定期检查用户状态（防止localStorage被外部修改）
    const interval = setInterval(checkUserStatus, 5000)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      clearInterval(interval)
    }
  }, [])

  const checkUserStatus = () => {
    try {
      console.log("🔍 Header检查用户状态")
      const currentUser = UltraSimpleAuth.getUser()

      if (currentUser) {
        console.log("✅ 用户已登录:", currentUser)
        setUser(currentUser)
      } else {
        console.log("❌ 用户未登录")
        setUser(null)
      }
    } catch (error) {
      console.error("💥 检查用户状态失败:", error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      console.log("🚪 开始登出")

      // 调用登出API
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      })

      // 清除本地状态
      UltraSimpleAuth.clearUser()
      setUser(null)

      console.log("✅ 登出成功，跳转到首页")

      // 强制跳转到首页
      window.location.href = "/"
    } catch (error) {
      console.error("💥 登出错误:", error)
      // 即使API调用失败，也要清除本地状态
      UltraSimpleAuth.clearUser()
      setUser(null)
      window.location.href = "/"
    }
  }

  const getPageTitle = () => {
    switch (currentPage) {
      case "herbs":
        return "本草纲目"
      case "formulas":
        return "方剂库"
      case "theory":
        return "配伍理论"
      case "custom":
        return "智能配伍"
      default:
        return ""
    }
  }

  return (
    <header className="bg-white/90 backdrop-blur-sm border-b shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3">
            <div className="relative">
              <BookOpen className="h-6 w-6 text-amber-700" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full"></div>
            </div>
            <div>
              <span className="font-bold text-gray-900">中药配伍学习平台</span>
              {getPageTitle() && <span className="text-xs text-amber-700 ml-2">{getPageTitle()}</span>}
            </div>
          </Link>

          <nav className="flex items-center space-x-6">
            <Link href="/formulas" className="text-gray-700 hover:text-amber-700 font-medium transition-colors">
              方剂库
            </Link>
            <Link href="/herbs" className="text-gray-700 hover:text-amber-700 font-medium transition-colors">
              本草纲目
            </Link>
            <Link href="/theory" className="text-gray-700 hover:text-amber-700 font-medium transition-colors">
              配伍理论
            </Link>
            <Link href="/custom" className="text-gray-700 hover:text-amber-700 font-medium transition-colors">
              智能配伍
            </Link>

            {loading ? (
              <div className="w-24 h-8 bg-gray-200 animate-pulse rounded"></div>
            ) : user ? (
              <div className="flex items-center space-x-2">
                {user.role === "admin" ? (
                  <Link href="/admin">
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-purple-200 text-purple-700 hover:bg-purple-50"
                    >
                      <User className="h-4 w-4 mr-1" />
                      管理后台
                    </Button>
                  </Link>
                ) : (
                  <Link href="/user/dashboard">
                    <Button variant="outline" size="sm" className="border-amber-200 text-amber-700 hover:bg-amber-50">
                      <User className="h-4 w-4 mr-1" />
                      {user.username}
                    </Button>
                  </Link>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="border-red-200 text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4 mr-1" />
                  退出
                </Button>
              </div>
            ) : (
              <Link href="/login">
                <Button variant="outline" className="border-amber-600 text-amber-700 hover:bg-amber-50">
                  登录学堂
                </Button>
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
