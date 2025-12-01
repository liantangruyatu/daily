"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Heart, Filter, BookMarked } from "lucide-react"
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
}

interface User {
  username: string
  email: string
  role: string
  id: string
}

export default function FormulasPage() {
  const [formulas, setFormulas] = useState<Formula[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [favorites, setFavorites] = useState<number[]>([])
  const [expandedPrinciples, setExpandedPrinciples] = useState<Set<number>>(new Set())

  useEffect(() => {
    fetchFormulas()

    // 检查用户登录状态
    const storedUser = localStorage.getItem("tcm_user")
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser)
        setUser(userData)

        // 获取用户收藏
        const userFavorites = localStorage.getItem(`favorites_${userData.id}`)
        if (userFavorites) {
          const favoritesList = JSON.parse(userFavorites)
          const formulaFavorites = favoritesList
            .filter((item: any) => item.type === "formula")
            .map((item: any) => item.id)
          setFavorites(formulaFavorites)
        }
      } catch (error) {
        console.error("解析用户数据失败:", error)
      }
    }
  }, [])

  const fetchFormulas = async () => {
    try {
      const params = new URLSearchParams()
      if (searchTerm) params.append("search", searchTerm)
      if (selectedCategory !== "all") params.append("category", selectedCategory)

      const response = await fetch(`/api/formulas?${params.toString()}`)
      if (response.ok) {
        const data = await response.json()
        setFormulas(data)
      } else {
        console.error("获取方剂数据失败")
      }
    } catch (error) {
      console.error("获取方剂数据失败:", error)
    } finally {
      setLoading(false)
    }
  }

  const toggleFavorite = (formulaId: number, formulaName: string) => {
    if (!user) {
      alert("请先登录")
      return
    }

    const userFavoritesKey = `favorites_${user.id}`
    const existingFavorites = JSON.parse(localStorage.getItem(userFavoritesKey) || "[]")

    const isFavorited = existingFavorites.some((item: any) => item.id === formulaId && item.type === "formula")

    if (isFavorited) {
      // 取消收藏
      const newFavorites = existingFavorites.filter((item: any) => !(item.id === formulaId && item.type === "formula"))
      localStorage.setItem(userFavoritesKey, JSON.stringify(newFavorites))
      setFavorites(favorites.filter((id) => id !== formulaId))
    } else {
      // 添加收藏
      const newFavorite = {
        id: formulaId,
        name: formulaName,
        type: "formula",
        date: new Date().toISOString().split("T")[0],
      }
      const newFavorites = [...existingFavorites, newFavorite]
      localStorage.setItem(userFavoritesKey, JSON.stringify(newFavorites))
      setFavorites([...favorites, formulaId])
    }
  }

  const filteredFormulas = formulas.filter((formula) => {
    const matchesSearch =
      formula.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      formula.effects.toLowerCase().includes(searchTerm.toLowerCase()) ||
      formula.indications.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || formula.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const categories = ["all", "补益剂", "解表剂", "泻下剂", "和解剂", "清热剂", "温里剂", "理气剂", "理血剂"]

  // 重新获取数据当搜索或分类改变时
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchFormulas()
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchTerm, selectedCategory])

  const togglePrinciple = (formulaId: number) => {
    const newExpanded = new Set(expandedPrinciples)
    if (newExpanded.has(formulaId)) {
      newExpanded.delete(formulaId)
    } else {
      newExpanded.add(formulaId)
    }
    setExpandedPrinciples(newExpanded)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
        <Header currentPage="formulas" />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
              <p className="text-gray-600">加载中...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      <Header currentPage="formulas" />

      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <BookMarked className="h-12 w-12 text-amber-600 mr-4" />
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">方剂库</h1>
              <p className="text-lg text-gray-600">探索经典方剂，学习配伍智慧</p>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white/80 backdrop-blur-sm rounded-lg shadow-lg p-6 mb-8 border border-amber-200">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="搜索方剂名称、功效、主治..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-amber-200 focus:border-amber-400"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-48 border-amber-200 focus:border-amber-400">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="选择分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部分类</SelectItem>
                {categories.slice(1).map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6 text-center">
          <p className="text-gray-600">
            找到 <span className="font-semibold text-amber-600">{filteredFormulas.length}</span> 个方剂
          </p>
        </div>

        {/* Formula Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFormulas.map((formula) => (
            <Card
              key={formula.id}
              className="hover:shadow-xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm"
            >
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl text-gray-900 mb-2">{formula.name}</CardTitle>
                    <CardDescription className="text-sm text-gray-500 mb-2">{formula.pinyin}</CardDescription>
                    <CardDescription className="text-xs text-gray-400">出处：{formula.source}</CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleFavorite(formula.id, formula.name)}
                    className={favorites.includes(formula.id) ? "text-red-500" : "text-gray-400"}
                  >
                    <Heart className={`h-4 w-4 ${favorites.includes(formula.id) ? "fill-current" : ""}`} />
                  </Button>
                </div>
                <Badge variant="secondary" className="w-fit bg-amber-100 text-amber-800 border-amber-200">
                  {formula.category}
                </Badge>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-sm text-gray-700 mb-2 flex items-center">
                      <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                      功效
                    </h4>
                    <p className="text-sm text-gray-600 leading-relaxed">{formula.effects}</p>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm text-gray-700 mb-2 flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      主治
                    </h4>
                    <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{formula.indications}</p>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm text-gray-700 mb-2 flex items-center">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      配伍原理
                    </h4>
                    <div className="cursor-pointer" onClick={() => togglePrinciple(formula.id)}>
                      <p
                        className={`text-sm text-gray-600 leading-relaxed transition-all duration-300 ${expandedPrinciples.has(formula.id) ? "" : "line-clamp-2"}`}
                      >
                        {formula.composition_principle}
                      </p>
                      <div className="flex items-center justify-center mt-2">
                        <span className="text-xs text-amber-600 hover:text-amber-700 font-medium">
                          {expandedPrinciples.has(formula.id) ? "收起 ↑" : "展开 ↓"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredFormulas.length === 0 && !loading && (
          <div className="text-center py-12">
            <BookMarked className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">未找到相关方剂</h3>
            <p className="text-gray-600">请尝试调整搜索条件或分类筛选</p>
          </div>
        )}

        {/* Footer Info */}
        <div className="mt-12 text-center">
          <div className="bg-white/60 backdrop-blur-sm rounded-lg p-6 border border-amber-200">
            <h3 className="text-lg font-medium text-gray-900 mb-2">关于方剂库</h3>
            <p className="text-gray-600 leading-relaxed">
              本方剂库收录了中医经典方剂，包含详细的功效、主治、配伍原理等信息。
              为中医学习者和从业者提供准确可靠的参考资料。
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
