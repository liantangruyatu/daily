"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Leaf, Heart, ArrowLeft, AlertTriangle, Info, Zap, Target } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import Header from "@/components/header"

interface Herb {
  id: number
  name: string
  pinyin: string
  latin_name: string
  category: string
  nature: string
  flavor: string
  meridian: string
  effects: string
  indications: string
  dosage: string
  contraindications: string
  image_url: string
}

interface RelatedFormula {
  id: number
  name: string
  role: string
}

interface User {
  username: string
  email: string
  role: string
  id: string
}

export default function HerbDetailPage() {
  const params = useParams()
  const [herb, setHerb] = useState<Herb | null>(null)
  const [relatedFormulas, setRelatedFormulas] = useState<RelatedFormula[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [isFavorited, setIsFavorited] = useState(false)
  const [imageError, setImageError] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchHerbDetail(params.id as string)
    }

    // 检查用户登录状态
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser)
        setUser(userData)
      } catch (error) {
        console.error("解析用户数据失败:", error)
      }
    }
  }, [params.id])

  useEffect(() => {
    if (user && herb) {
      // 检查是否已收藏
      const userFavorites = localStorage.getItem(`favorites_${user.id}`)
      if (userFavorites) {
        const favoritesList = JSON.parse(userFavorites)
        const isAlreadyFavorited = favoritesList.some((item: any) => item.id === herb.id && item.type === "herb")
        setIsFavorited(isAlreadyFavorited)
      }
    }
  }, [user, herb])

  const fetchHerbDetail = async (id: string) => {
    try {
      const response = await fetch(`/api/herbs/${id}`)
      const data = await response.json()
      setHerb(data.herb)
      setRelatedFormulas(data.relatedFormulas || [])
    } catch (error) {
      console.error("获取中药材详情失败:", error)
    } finally {
      setLoading(false)
    }
  }

  const toggleFavorite = () => {
    if (!user) {
      alert("请先登录")
      return
    }

    if (!herb) return

    const userFavoritesKey = `favorites_${user.id}`
    const existingFavorites = JSON.parse(localStorage.getItem(userFavoritesKey) || "[]")

    if (isFavorited) {
      // 取消收藏
      const newFavorites = existingFavorites.filter((item: any) => !(item.id === herb.id && item.type === "herb"))
      localStorage.setItem(userFavoritesKey, JSON.stringify(newFavorites))
      setIsFavorited(false)
    } else {
      // 添加收藏
      const newFavorite = {
        id: herb.id,
        name: herb.name,
        type: "herb",
        date: new Date().toISOString().split("T")[0],
      }
      const newFavorites = [...existingFavorites, newFavorite]
      localStorage.setItem(userFavoritesKey, JSON.stringify(newFavorites))
      setIsFavorited(true)
    }
  }

  const getNatureColor = (nature: string) => {
    switch (nature) {
      case "寒":
      case "凉":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "热":
      case "温":
        return "bg-red-100 text-red-800 border-red-200"
      case "平":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const handleImageError = () => {
    setImageError(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  if (!herb) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <Leaf className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">中药材未找到</h2>
          <p className="text-gray-600 mb-4">请检查链接是否正确</p>
          <Link href="/herbs">
            <Button className="bg-green-600 hover:bg-green-700">返回本草纲目</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <Header currentPage="herbs" />

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
          <Link href="/herbs" className="hover:text-green-600 transition-colors">
            本草纲目
          </Link>
          <span>/</span>
          <span className="text-gray-900">{herb.name}</span>
        </div>

        {/* Back Button */}
        <Link href="/herbs">
          <Button variant="outline" className="mb-6 border-green-200 text-green-700 hover:bg-green-50">
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回本草纲目
          </Button>
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info Card */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-4">
                      <Leaf className="h-8 w-8 text-green-600" />
                      <div>
                        <CardTitle className="text-3xl text-gray-900">{herb.name}</CardTitle>
                        <CardDescription className="text-lg text-gray-600 mt-1">{herb.pinyin}</CardDescription>
                        {herb.latin_name && (
                          <CardDescription className="text-sm text-gray-500 italic mt-1">
                            {herb.latin_name}
                          </CardDescription>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <Badge variant="secondary" className="bg-green-100 text-green-800 px-3 py-1">
                        {herb.category}
                      </Badge>
                      <Badge variant="outline" className={`px-3 py-1 ${getNatureColor(herb.nature)}`}>
                        {herb.nature}性
                      </Badge>
                    </div>
                  </div>

                  <Button
                    variant={isFavorited ? "default" : "outline"}
                    size="sm"
                    onClick={toggleFavorite}
                    className={
                      isFavorited
                        ? "bg-red-500 hover:bg-red-600 text-white"
                        : "border-red-200 text-red-600 hover:bg-red-50"
                    }
                  >
                    <Heart className={`h-4 w-4 mr-1 ${isFavorited ? "fill-current" : ""}`} />
                    {isFavorited ? "已收藏" : "收藏"}
                  </Button>
                </div>
              </CardHeader>
            </Card>

            {/* Properties Card */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Info className="h-5 w-5 mr-2 text-blue-600" />
                  药性归经
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">性味</h4>
                    <p className="text-gray-900 bg-gray-50 rounded-lg p-3">{herb.flavor}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">归经</h4>
                    <p className="text-gray-900 bg-gray-50 rounded-lg p-3">{herb.meridian}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Effects Card */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Zap className="h-5 w-5 mr-2 text-yellow-600" />
                  功效作用
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-4 border border-yellow-200">
                  <p className="text-gray-900 leading-relaxed text-lg">{herb.effects}</p>
                </div>
              </CardContent>
            </Card>

            {/* Indications Card */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2 text-green-600" />
                  主治病症
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
                  <p className="text-gray-900 leading-relaxed">{herb.indications}</p>
                </div>
              </CardContent>
            </Card>

            {/* Usage and Contraindications */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg">用法用量</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <p className="text-blue-900 font-medium text-lg">{herb.dosage}</p>
                    <p className="text-blue-700 text-sm mt-2">煎服，或入丸散</p>
                  </div>
                </CardContent>
              </Card>

              {herb.contraindications && (
                <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <AlertTriangle className="h-4 w-4 mr-2 text-red-600" />
                      注意事项
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                      <p className="text-red-900 leading-relaxed">{herb.contraindications}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Herb Image */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="aspect-square bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg flex items-center justify-center mb-4 overflow-hidden">
                  {herb.image_url && !imageError ? (
                    <img
                      src={herb.image_url || "/placeholder.svg"}
                      alt={herb.name}
                      className="w-full h-full object-cover rounded-lg"
                      onError={handleImageError}
                      onLoad={() => console.log(`图片加载成功: ${herb.image_url}`)}
                    />
                  ) : (
                    <div className="text-center">
                      <Leaf className="h-16 w-16 text-green-400 mx-auto mb-2" />
                      <p className="text-green-600 font-medium">{herb.name}</p>
                      {herb.image_url && imageError && <p className="text-xs text-red-500 mt-1">图片加载失败</p>}
                      {herb.image_url && <p className="text-xs text-gray-500 mt-1 break-all">{herb.image_url}</p>}
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <h3 className="font-medium text-gray-900 mb-1">{herb.name}</h3>
                  <p className="text-sm text-gray-600">{herb.category}</p>
                </div>
              </CardContent>
            </Card>

            {/* Related Formulas */}
            {relatedFormulas.length > 0 && (
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg">相关方剂</CardTitle>
                  <CardDescription>包含此药材的经典方剂</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {relatedFormulas.map((formula) => (
                      <div key={formula.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <h4 className="font-medium text-gray-900">{formula.name}</h4>
                          <p className="text-sm text-gray-600">{formula.role}</p>
                        </div>
                        <Link href={`/formulas/${formula.id}`}>
                          <Button size="sm" variant="outline">
                            查看
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
