"use client"

import { Badge } from "@/components/ui/badge"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Leaf, Heart, LogOut, BookMarked, Sparkles } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface User {
  username: string
  email: string
  role: string
  id: string
}

interface FavoriteItem {
  id: number
  name: string
  type: "herb" | "formula"
  date: string
}

interface CustomFormula {
  id: number
  name: string
  date: string
  herbs: string[]
  aiScore: number
}

export default function UserDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const [customFormulas, setCustomFormulas] = useState<CustomFormula[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 检查用户是否登录
    const storedUser = localStorage.getItem("user")
    if (!storedUser) {
      router.push("/login")
      return
    }

    try {
      const userData = JSON.parse(storedUser)

      // 如果是管理员，跳转到管理后台
      if (userData.role === "admin") {
        router.push("/admin")
        return
      }

      setUser(userData)

      // 获取用户的收藏数据
      const userFavorites = localStorage.getItem(`favorites_${userData.id}`)
      if (userFavorites) {
        setFavorites(JSON.parse(userFavorites))
      }

      // 获取用户的自定义方剂数据
      const userCustomFormulas = localStorage.getItem(`custom_formulas_${userData.id}`)
      if (userCustomFormulas) {
        setCustomFormulas(JSON.parse(userCustomFormulas))
      }
    } catch (error) {
      console.error("解析用户数据失败:", error)
      router.push("/login")
    } finally {
      setLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/")
  }

  const removeFavorite = (id: number) => {
    const newFavorites = favorites.filter((item) => item.id !== id)
    setFavorites(newFavorites)
    if (user) {
      localStorage.setItem(`favorites_${user.id}`, JSON.stringify(newFavorites))
    }
  }

  const removeCustomFormula = (id: number) => {
    const newCustomFormulas = customFormulas.filter((formula) => formula.id !== id)
    setCustomFormulas(newCustomFormulas)
    if (user) {
      localStorage.setItem(`custom_formulas_${user.id}`, JSON.stringify(newCustomFormulas))
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3">
              <div className="relative">
                <BookOpen className="h-6 w-6 text-amber-700" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full"></div>
              </div>
              <div>
                <span className="font-bold text-gray-900">本草学堂</span>
                <span className="text-xs text-amber-700 ml-2">个人中心</span>
              </div>
            </Link>
            <nav className="flex items-center space-x-6">
              <Link href="/formulas" className="text-gray-700 hover:text-amber-700 font-medium transition-colors">
                方剂库
              </Link>
              <Link href="/herbs" className="text-gray-700 hover:text-amber-700 font-medium transition-colors">
                本草纲目
              </Link>
              <Link href="/custom" className="text-gray-700 hover:text-amber-700 font-medium transition-colors">
                智能配伍
              </Link>
              <div className="flex items-center space-x-2">
                <span className="text-amber-700 font-medium">{user?.username}</span>
                <Button variant="outline" size="sm" onClick={handleLogout} className="border-red-200 text-red-600">
                  <LogOut className="h-4 w-4 mr-1" />
                  退出
                </Button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* User Info */}
        <Card className="mb-8 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {user?.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{user?.username}</h2>
                <p className="text-gray-600">{user?.email}</p>
                <div className="flex items-center mt-1">
                  <span className="text-xs px-2 py-1 bg-amber-100 text-amber-800 rounded-full">学习者</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <Tabs defaultValue="favorites" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="favorites" className="text-base">
              <Heart className="h-4 w-4 mr-2" />
              我的收藏
            </TabsTrigger>
            <TabsTrigger value="custom" className="text-base">
              <Sparkles className="h-4 w-4 mr-2" />
              自定义方剂
            </TabsTrigger>
          </TabsList>

          <TabsContent value="favorites">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorites.length > 0 ? (
                favorites.map((item) => (
                  <Card
                    key={item.id}
                    className="shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center">
                          {item.type === "herb" ? (
                            <Leaf className="h-5 w-5 text-green-600 mr-2" />
                          ) : (
                            <BookMarked className="h-5 w-5 text-amber-600 mr-2" />
                          )}
                          <CardTitle className="text-lg">{item.name}</CardTitle>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFavorite(item.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Heart className="h-4 w-4 fill-current" />
                        </Button>
                      </div>
                      <CardDescription>收藏于 {item.date}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between items-center">
                        <Badge
                          variant="outline"
                          className={
                            item.type === "herb" ? "border-green-200 text-green-700" : "border-amber-200 text-amber-700"
                          }
                        >
                          {item.type === "herb" ? "中药材" : "方剂"}
                        </Badge>
                        <Link href={item.type === "herb" ? `/herbs/${item.id}` : `/formulas/${item.id}`}>
                          <Button size="sm" variant="outline">
                            查看详情
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-3 text-center py-12">
                  <Heart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">暂无收藏</h3>
                  <p className="text-gray-600 mb-4">浏览方剂库和本草纲目，收藏您感兴趣的内容</p>
                  <div className="flex justify-center space-x-4">
                    <Link href="/herbs">
                      <Button variant="outline" className="border-green-600 text-green-700">
                        <Leaf className="h-4 w-4 mr-2" />
                        浏览中药材
                      </Button>
                    </Link>
                    <Link href="/formulas">
                      <Button variant="outline" className="border-amber-600 text-amber-700">
                        <BookMarked className="h-4 w-4 mr-2" />
                        浏览方剂
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="custom">
            <div className="grid md:grid-cols-2 gap-6">
              {customFormulas.length > 0 ? (
                customFormulas.map((formula) => (
                  <Card
                    key={formula.id}
                    className="shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{formula.name}</CardTitle>
                          <CardDescription>创建于 {formula.date}</CardDescription>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="text-right">
                            <div className="text-lg font-bold text-green-600">{formula.aiScore}/10</div>
                            <div className="text-xs text-gray-500">AI评分</div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeCustomFormula(formula.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            ×
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-2">组成药材</h4>
                          <div className="flex flex-wrap gap-2">
                            {formula.herbs.map((herb, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {herb}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                          <Button size="sm" variant="outline">
                            查看详情
                          </Button>
                          <Button size="sm" className="bg-amber-600 hover:bg-amber-700">
                            重新编辑
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-2 text-center py-12">
                  <Sparkles className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">暂无自定义方剂</h3>
                  <p className="text-gray-600 mb-4">使用智能配伍功能创建您的专属方剂</p>
                  <Link href="/custom">
                    <Button className="bg-amber-600 hover:bg-amber-700">
                      <Sparkles className="h-4 w-4 mr-2" />
                      开始配伍
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
