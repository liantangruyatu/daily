"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Heart, ArrowLeft, Info, Zap, Target, BookMarked, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import Header from "@/components/header"

interface Formula {
  id: number
  name: string
  pinyin: string
  source: string
  category: string
  effects: string
  indications: string
  composition_principle: string
  preparation_method?: string
  usage_dosage?: string
  contraindications?: string
  clinical_applications?: string
  image_url?: string
}

interface HerbComposition {
  herb_id: number
  herb_name: string
  role: string
  dosage: string
}

interface RelatedFormula {
  id: number
  name: string
  category: string
}

interface User {
  username: string
  email: string
  role: string
  id: string
}

export default function FormulaDetailPage() {
  const params = useParams()
  const [formula, setFormula] = useState<Formula | null>(null)
  const [compositions, setCompositions] = useState<HerbComposition[]>([])
  const [relatedFormulas, setRelatedFormulas] = useState<RelatedFormula[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [isFavorited, setIsFavorited] = useState(false)
  const [imageError, setImageError] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchFormulaDetail(params.id as string)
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
    if (user && formula) {
      // 检查是否已收藏
      const userFavorites = localStorage.getItem(`favorites_${user.id}`)
      if (userFavorites) {
        const favoritesList = JSON.parse(userFavorites)
        const isAlreadyFavorited = favoritesList.some((item: any) => item.id === formula.id && item.type === "formula")
        setIsFavorited(isAlreadyFavorited)
      }
    }
  }, [user, formula])

  const fetchFormulaDetail = async (id: string) => {
    try {
      const response = await fetch(`/api/formulas/${id}`)
      const data = await response.json()

      // 添加数据验证
      if (!data || !data.formula) {
        console.error("API返回数据格式错误:", data)
        setFormula(null)
        setLoading(false)
        return
      }

      setFormula(data.formula)

      // 模拟方剂组成数据，实际应从API获取
      const mockCompositions: HerbComposition[] = [
        { herb_id: 1, herb_name: "人参", role: "君药", dosage: "9g" },
        { herb_id: 2, herb_name: "白术", role: "臣药", dosage: "9g" },
        { herb_id: 3, herb_name: "茯苓", role: "佐药", dosage: "9g" },
        { herb_id: 4, herb_name: "甘草", role: "使药", dosage: "6g" },
      ]

      // 安全地访问 formula.id
      const formulaId = data.formula?.id
      if (formulaId === 1) {
        // 四君子汤
        setCompositions(mockCompositions)
      } else if (formulaId === 2) {
        // 四物汤
        setCompositions([
          { herb_id: 5, herb_name: "当归", role: "君药", dosage: "10g" },
          { herb_id: 8, herb_name: "熟地黄", role: "臣药", dosage: "12g" },
          { herb_id: 7, herb_name: "白芍", role: "佐药", dosage: "10g" },
          { herb_id: 6, herb_name: "川芎", role: "使药", dosage: "6g" },
        ])
      } else {
        // 其他方剂的组成，实际应从API获取
        setCompositions(mockCompositions.slice(0, 2))
      }

      setRelatedFormulas(data.relatedFormulas || [])
    } catch (error) {
      console.error("获取方剂详情失败:", error)
      setFormula(null)
    } finally {
      setLoading(false)
    }
  }

  const toggleFavorite = () => {
    if (!user) {
      alert("请先登录")
      return
    }

    if (!formula) return

    const userFavoritesKey = `favorites_${user.id}`
    const existingFavorites = JSON.parse(localStorage.getItem(userFavoritesKey) || "[]")

    if (isFavorited) {
      // 取消收藏
      const newFavorites = existingFavorites.filter((item: any) => !(item.id === formula.id && item.type === "formula"))
      localStorage.setItem(userFavoritesKey, JSON.stringify(newFavorites))
      setIsFavorited(false)
    } else {
      // 添加收藏
      const newFavorite = {
        id: formula.id,
        name: formula.name,
        type: "formula",
        date: new Date().toISOString().split("T")[0],
      }
      const newFavorites = [...existingFavorites, newFavorite]
      localStorage.setItem(userFavoritesKey, JSON.stringify(newFavorites))
      setIsFavorited(true)
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "君药":
        return "bg-red-100 text-red-800 border-red-200"
      case "臣药":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "佐药":
        return "bg-green-100 text-green-800 border-green-200"
      case "使药":
        return "bg-purple-100 text-purple-800 border-purple-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const handleImageError = () => {
    setImageError(true)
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

  if (!formula) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <BookMarked className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">方剂未找到</h2>
          <p className="text-gray-600 mb-4">请检查链接是否正确</p>
          <Link href="/formulas">
            <Button className="bg-amber-600 hover:bg-amber-700">返回方剂库</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      <Header currentPage="formulas" />

      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
          <Link href="/formulas" className="hover:text-amber-600 transition-colors">
            方剂库
          </Link>
          <span>/</span>
          <span className="text-gray-900">{formula.name}</span>
        </div>

        {/* Back Button */}
        <Link href="/formulas">
          <Button variant="outline" className="mb-6 border-amber-200 text-amber-700 hover:bg-amber-50">
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回方剂库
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
                      <BookMarked className="h-8 w-8 text-amber-600" />
                      <div>
                        <CardTitle className="text-3xl text-gray-900">{formula.name}</CardTitle>
                        <CardDescription className="text-lg text-gray-600 mt-1">{formula.pinyin}</CardDescription>
                        <CardDescription className="text-sm text-gray-500 mt-1">出处：{formula.source}</CardDescription>
                      </div>
                    </div>

                    <Badge variant="secondary" className="bg-amber-100 text-amber-800 px-3 py-1">
                      {formula.category}
                    </Badge>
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

            {/* Effects Card */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Zap className="h-5 w-5 mr-2 text-yellow-600" />
                  功效
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-4 border border-yellow-200">
                  <p className="text-gray-900 leading-relaxed text-lg">{formula.effects}</p>
                </div>
              </CardContent>
            </Card>

            {/* Indications Card */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2 text-amber-600" />
                  主治
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-4 border border-amber-200">
                  <p className="text-gray-900 leading-relaxed">{formula.indications}</p>
                </div>
              </CardContent>
            </Card>

            {/* Composition Card */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Info className="h-5 w-5 mr-2 text-blue-600" />
                  组成
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {compositions.map((comp, index) => (
                    <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                      <Badge variant="outline" className={`px-3 py-1 ${getRoleColor(comp.role)}`}>
                        {comp.role}
                      </Badge>
                      <div className="flex-1">
                        <Link
                          href={`/herbs/${comp.herb_id}`}
                          className="font-medium text-gray-900 hover:text-amber-600"
                        >
                          {comp.herb_name}
                        </Link>
                      </div>
                      <div className="text-amber-700 font-medium">{comp.dosage}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Composition Principle */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BookOpen className="h-5 w-5 mr-2 text-purple-600" />
                  配伍原理
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-4 border border-purple-200">
                  <p className="text-gray-900 leading-relaxed">{formula.composition_principle}</p>
                </div>
              </CardContent>
            </Card>

            {/* Preparation and Usage */}
            {(formula.preparation_method || formula.usage_dosage) && (
              <div className="grid md:grid-cols-2 gap-6">
                {formula.preparation_method && (
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-lg">制法</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <p className="text-blue-900 leading-relaxed">{formula.preparation_method}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {formula.usage_dosage && (
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-lg">用法用量</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                        <p className="text-green-900 leading-relaxed">{formula.usage_dosage}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Contraindications and Clinical Applications */}
            {(formula.contraindications || formula.clinical_applications) && (
              <div className="grid md:grid-cols-2 gap-6">
                {formula.contraindications && (
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center">
                        <AlertTriangle className="h-4 w-4 mr-2 text-red-600" />
                        禁忌
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                        <p className="text-red-900 leading-relaxed">{formula.contraindications}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {formula.clinical_applications && (
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-lg">临床应用</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                        <p className="text-amber-900 leading-relaxed">{formula.clinical_applications}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Formula Image */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="aspect-square bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center mb-4 overflow-hidden">
                  {formula.image_url && !imageError ? (
                    <img
                      src={formula.image_url || "/placeholder.svg"}
                      alt={formula.name}
                      className="w-full h-full object-cover rounded-lg"
                      onError={handleImageError}
                      onLoad={() => console.log(`图片加载成功: ${formula.image_url}`)}
                    />
                  ) : (
                    <div className="text-center">
                      <BookMarked className="h-16 w-16 text-amber-400 mx-auto mb-2" />
                      <p className="text-amber-600 font-medium">{formula.name}</p>
                      {formula.image_url && imageError && <p className="text-xs text-red-500 mt-1">图片加载失败</p>}
                      {formula.image_url && <p className="text-xs text-gray-500 mt-1 break-all">{formula.image_url}</p>}
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <h3 className="font-medium text-gray-900 mb-1">{formula.name}</h3>
                  <p className="text-sm text-gray-600">{formula.category}</p>
                </div>
              </CardContent>
            </Card>

            {/* Related Formulas */}
            {relatedFormulas.length > 0 && (
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg">相关方剂</CardTitle>
                  <CardDescription>同类方剂推荐</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {relatedFormulas.map((formula) => (
                      <div key={formula.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <h4 className="font-medium text-gray-900">{formula.name}</h4>
                          <p className="text-sm text-gray-600">{formula.category}</p>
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
