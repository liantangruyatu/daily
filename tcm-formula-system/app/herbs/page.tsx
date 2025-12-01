"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Heart, Filter, Eye, Leaf } from "lucide-react"
import Link from "next/link"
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

interface User {
  username: string
  email: string
  role: string
  id: string
}

export default function HerbsPage() {
  const [herbs, setHerbs] = useState<Herb[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedNature, setSelectedNature] = useState("all")
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [favorites, setFavorites] = useState<number[]>([])

  useEffect(() => {
    fetchHerbs()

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
          const herbFavorites = favoritesList.filter((item: any) => item.type === "herb").map((item: any) => item.id)
          setFavorites(herbFavorites)
        }
      } catch (error) {
        console.error("解析用户数据失败:", error)
      }
    }
  }, [])

  const fetchHerbs = async () => {
    try {
      const response = await fetch("/api/herbs")
      const data = await response.json()
      setHerbs(data)
    } catch (error) {
      console.error("获取中药材数据失败:", error)
    } finally {
      setLoading(false)
    }
  }

  const toggleFavorite = (herbId: number, herbName: string) => {
    if (!user) {
      alert("请先登录")
      return
    }

    const userFavoritesKey = `favorites_${user.id}`
    const existingFavorites = JSON.parse(localStorage.getItem(userFavoritesKey) || "[]")

    const isFavorited = existingFavorites.some((item: any) => item.id === herbId && item.type === "herb")

    if (isFavorited) {
      // 取消收藏
      const newFavorites = existingFavorites.filter((item: any) => !(item.id === herbId && item.type === "herb"))
      localStorage.setItem(userFavoritesKey, JSON.stringify(newFavorites))
      setFavorites(favorites.filter((id) => id !== herbId))
    } else {
      // 添加收藏
      const newFavorite = {
        id: herbId,
        name: herbName,
        type: "herb",
        date: new Date().toISOString().split("T")[0],
      }
      const newFavorites = [...existingFavorites, newFavorite]
      localStorage.setItem(userFavoritesKey, JSON.stringify(newFavorites))
      setFavorites([...favorites, herbId])
    }
  }

  const filteredHerbs = herbs.filter((herb) => {
    const matchesSearch =
      herb.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      herb.effects.toLowerCase().includes(searchTerm.toLowerCase()) ||
      herb.indications.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || herb.category === selectedCategory
    const matchesNature = selectedNature === "all" || herb.nature === selectedNature
    return matchesSearch && matchesCategory && matchesNature
  })

  const categories = [
    "all",
    "解表药",
    "清热药",
    "温里药",
    "理气药",
    "活血化瘀药",
    "化痰药",
    "安神药",
    "补虚药",
    "利水渗湿药",
  ]
  const natures = ["all", "寒", "凉", "平", "温", "热"]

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <Header currentPage="herbs" />

      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">本草纲目</h1>
          <p className="text-gray-600">探索中药材的奥秘，学习传统药理知识</p>
        </div>

        {/* Search and Filter */}
        <div className="bg-white/80 backdrop-blur-sm rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="搜索中药材名称、功效、主治..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-40">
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
            <Select value={selectedNature} onValueChange={setSelectedNature}>
              <SelectTrigger className="w-full md:w-32">
                <SelectValue placeholder="药性" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部药性</SelectItem>
                {natures.slice(1).map((nature) => (
                  <SelectItem key={nature} value={nature}>
                    {nature}性
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results */}
        <div className="mb-4">
          <p className="text-gray-600">
            找到 <span className="font-semibold text-green-600">{filteredHerbs.length}</span> 味中药材
          </p>
        </div>

        {/* Herb Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredHerbs.map((herb) => (
            <Card key={herb.id} className="hover:shadow-lg transition-shadow bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg text-gray-900">{herb.name}</CardTitle>
                    <CardDescription className="text-sm text-gray-500 mt-1">{herb.pinyin}</CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleFavorite(herb.id, herb.name)}
                    className={favorites.includes(herb.id) ? "text-red-500" : "text-gray-400"}
                  >
                    <Heart className={`h-4 w-4 ${favorites.includes(herb.id) ? "fill-current" : ""}`} />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    {herb.category}
                  </Badge>
                  <Badge variant="outline" className={`${getNatureColor(herb.nature)}`}>
                    {herb.nature}性
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div className="aspect-square bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg flex items-center justify-center mb-3">
                    <img
                      src={herb.image_url || "/placeholder.svg"}
                      alt={herb.name}
                      className="w-full h-full object-cover rounded-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.style.display = "none"
                        target.nextElementSibling?.classList.remove("hidden")
                      }}
                    />
                    <div className="hidden text-center">
                      <Leaf className="h-12 w-12 text-green-400 mx-auto mb-2" />
                      <p className="text-green-600 font-medium text-sm">{herb.name}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm text-gray-700 mb-1">功效</h4>
                    <p className="text-sm text-gray-600 line-clamp-2">{herb.effects}</p>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm text-gray-700 mb-1">主治</h4>
                    <p className="text-sm text-gray-600 line-clamp-2">{herb.indications}</p>
                  </div>

                  <div className="flex justify-center pt-2">
                    <Link href={`/herbs/${herb.id}`}>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700 w-full">
                        <Eye className="h-4 w-4 mr-1" />
                        查看详情
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredHerbs.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Search className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">未找到相关中药材</h3>
            <p className="text-gray-600">请尝试调整搜索条件或筛选条件</p>
          </div>
        )}
      </div>
    </div>
  )
}
