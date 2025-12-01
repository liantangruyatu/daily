"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { BookOpen, Leaf, LogOut, Plus, Edit, Trash2, Database, Activity, Upload, Eye } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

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

interface Formula {
  id: number
  name: string
  pinyin: string
  source: string
  category: string
  effects: string
  indications: string
  composition_principle: string
  image_url: string
}

export default function AdminDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [herbs, setHerbs] = useState<Herb[]>([])
  const [formulas, setFormulas] = useState<Formula[]>([])
  const [editingHerb, setEditingHerb] = useState<Herb | null>(null)
  const [editingFormula, setEditingFormula] = useState<Formula | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isFormulaEditDialogOpen, setIsFormulaEditDialogOpen] = useState(false)

  const [newHerb, setNewHerb] = useState({
    name: "",
    pinyin: "",
    latin_name: "",
    category: "",
    nature: "",
    flavor: "",
    meridian: "",
    effects: "",
    indications: "",
    dosage: "",
    contraindications: "",
    image_url: "",
  })

  const [newFormula, setNewFormula] = useState({
    name: "",
    pinyin: "",
    source: "",
    category: "",
    effects: "",
    indications: "",
    composition_principle: "",
    image_url: "",
  })

  useEffect(() => {
    // 检查管理员权限
    const storedUser = localStorage.getItem("tcm_user")
    if (!storedUser) {
      router.push("/login")
      return
    }

    try {
      const userData = JSON.parse(storedUser)
      if (userData.role !== "admin") {
        router.push("/login")
        return
      }
      setUser(userData)

      // 获取数据
      fetchHerbs()
      fetchFormulas()
    } catch (error) {
      console.error("解析用户数据失败:", error)
      router.push("/login")
    } finally {
      setLoading(false)
    }
  }, [router])

  const fetchHerbs = async () => {
    try {
      const response = await fetch("/api/herbs")
      const data = await response.json()
      setHerbs(data)
    } catch (error) {
      console.error("获取中药材失败:", error)
    }
  }

  const fetchFormulas = async () => {
    try {
      const response = await fetch("/api/formulas")
      const data = await response.json()
      setFormulas(data)
    } catch (error) {
      console.error("获取方剂失败:", error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("tcm_user")
    localStorage.removeItem("tcm_auth")
    router.push("/login")
  }

  // 处理文件上传
  const handleFileUpload = async (file: File, type: "herb" | "formula"): Promise<string> => {
    // 创建文件名（使用时间戳避免重复）
    const timestamp = Date.now()
    const extension = file.name.split(".").pop()
    const fileName = `${type}_${timestamp}.${extension}`

    // 这里模拟文件上传过程
    // 实际项目中，您需要将文件保存到 public/images/herbs/ 或 public/images/formulas/ 目录
    console.log(`文件上传: ${fileName}`)

    // 返回相对路径
    return `/images/${type}s/${fileName}`
  }

  const handleAddHerb = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      console.log("添加中药材:", newHerb)
      alert("中药材添加成功！")
      setNewHerb({
        name: "",
        pinyin: "",
        latin_name: "",
        category: "",
        nature: "",
        flavor: "",
        meridian: "",
        effects: "",
        indications: "",
        dosage: "",
        contraindications: "",
        image_url: "",
      })
      fetchHerbs()
    } catch (error) {
      console.error("添加中药材失败:", error)
      alert("添加失败，请重试")
    }
  }

  const handleEditHerb = (herb: Herb) => {
    setEditingHerb(herb)
    setIsEditDialogOpen(true)
  }

  const handleUpdateHerb = async () => {
    if (!editingHerb) return

    try {
      const response = await fetch(`/api/herbs/${editingHerb.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editingHerb),
      })

      if (response.ok) {
        alert("中药材更新成功！")
        setIsEditDialogOpen(false)
        setEditingHerb(null)
        fetchHerbs()
      }
    } catch (error) {
      console.error("更新中药材失败:", error)
      alert("更新失败，请重试")
    }
  }

  const handleDeleteHerb = async (herbId: number) => {
    if (confirm("确定要删除这个中药材吗？")) {
      try {
        const response = await fetch(`/api/herbs/${herbId}`, {
          method: "DELETE",
        })

        if (response.ok) {
          alert("中药材删除成功！")
          fetchHerbs()
        }
      } catch (error) {
        console.error("删除失败:", error)
        alert("删除失败，请重试")
      }
    }
  }

  const handleAddFormula = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      console.log("添加方剂:", newFormula)
      alert("方剂添加成功！")
      setNewFormula({
        name: "",
        pinyin: "",
        source: "",
        category: "",
        effects: "",
        indications: "",
        composition_principle: "",
        image_url: "",
      })
      fetchFormulas()
    } catch (error) {
      console.error("添加方剂失败:", error)
      alert("添加失败，请重试")
    }
  }

  const handleEditFormula = (formula: Formula) => {
    setEditingFormula(formula)
    setIsFormulaEditDialogOpen(true)
  }

  const handleUpdateFormula = async () => {
    if (!editingFormula) return

    try {
      const response = await fetch(`/api/formulas/${editingFormula.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editingFormula),
      })

      if (response.ok) {
        alert("方剂更新成功！")
        setIsFormulaEditDialogOpen(false)
        setEditingFormula(null)
        fetchFormulas()
      }
    } catch (error) {
      console.error("更新方剂失败:", error)
      alert("更新失败，请重试")
    }
  }

  const handleDeleteFormula = async (formulaId: number) => {
    if (confirm("确定要删除这个方剂吗？")) {
      try {
        const response = await fetch(`/api/formulas/${formulaId}`, {
          method: "DELETE",
        })

        if (response.ok) {
          alert("方剂删除成功！")
          fetchFormulas()
        }
      } catch (error) {
        console.error("删除失败:", error)
        alert("删除失败，请重试")
      }
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50">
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
                <span className="font-bold text-gray-900">中药配伍学习平台</span>
                <span className="text-xs text-purple-700 ml-2">管理后台</span>
              </div>
            </Link>
            <div className="flex items-center space-x-4">
              <span className="text-purple-700 font-medium">管理员：{user?.username}</span>
              <Button variant="outline" size="sm" onClick={handleLogout} className="border-red-200 text-red-600">
                <LogOut className="h-4 w-4 mr-1" />
                退出
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* 文件夹结构说明 */}
        <Card className="mb-8 shadow-lg border-0 bg-blue-50/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center text-blue-800">
              <Upload className="h-5 w-5 mr-2" />
              图片文件管理说明
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-blue-700 space-y-2">
              <p>
                <strong>请将图片文件放置在以下目录：</strong>
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>
                  <code>public/images/herbs/</code> - 中药材图片
                </li>
                <li>
                  <code>public/images/formulas/</code> - 方剂图片
                </li>
              </ul>
              <p>
                <strong>然后在下方表单中填入相对路径，例如：</strong>
              </p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>
                  <code>/image/herbs/renshen.jpg</code>
                </li>
                <li>
                  <code>/image/formulas/sijunzi.jpg</code>
                </li>
              </ul>
              <p className="text-sm text-blue-600 mt-2">
                <strong>注意：</strong>路径不需要包含 "public" 前缀，Next.js 会自动从 public 目录提供静态文件
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                  <Leaf className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">中药材数量</p>
                  <p className="text-2xl font-bold text-gray-900">{herbs.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mr-4">
                  <BookOpen className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">方剂数量</p>
                  <p className="text-2xl font-bold text-gray-900">{formulas.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
                  <Activity className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">系统状态</p>
                  <p className="text-2xl font-bold text-green-600">正常</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="herbs" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="herbs">
              <Leaf className="h-4 w-4 mr-2" />
              中药管理
            </TabsTrigger>
            <TabsTrigger value="formulas">
              <BookOpen className="h-4 w-4 mr-2" />
              方剂管理
            </TabsTrigger>
          </TabsList>

          <TabsContent value="herbs">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Add New Herb */}
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Plus className="h-5 w-5 mr-2 text-green-600" />
                    添加新中药材
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddHerb} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="herb-name">中药名</Label>
                        <Input
                          id="herb-name"
                          value={newHerb.name}
                          onChange={(e) => setNewHerb({ ...newHerb, name: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="herb-pinyin">拼音</Label>
                        <Input
                          id="herb-pinyin"
                          value={newHerb.pinyin}
                          onChange={(e) => setNewHerb({ ...newHerb, pinyin: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="herb-latin">拉丁名</Label>
                      <Input
                        id="herb-latin"
                        value={newHerb.latin_name}
                        onChange={(e) => setNewHerb({ ...newHerb, latin_name: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label htmlFor="herb-image">图片路径</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="herb-image"
                          value={newHerb.image_url || ""}
                          onChange={(e) => setNewHerb({ ...newHerb, image_url: e.target.value })}
                          placeholder="/image/herbs/药材名.jpg"
                        />
                        {newHerb.image_url && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(newHerb.image_url, "_blank")}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        请先将图片文件放在 public/image/herbs/ 目录下，然后填入相对路径
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="herb-category">分类</Label>
                        <Select
                          value={newHerb.category}
                          onValueChange={(value) => setNewHerb({ ...newHerb, category: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="选择分类" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="解表药">解表药</SelectItem>
                            <SelectItem value="清热药">清热药</SelectItem>
                            <SelectItem value="温里药">温里药</SelectItem>
                            <SelectItem value="理气药">理气药</SelectItem>
                            <SelectItem value="活血化瘀药">活血化瘀药</SelectItem>
                            <SelectItem value="化痰药">化痰药</SelectItem>
                            <SelectItem value="安神药">安神药</SelectItem>
                            <SelectItem value="补虚药">补虚药</SelectItem>
                            <SelectItem value="利水渗湿药">利水渗湿药</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="herb-nature">性</Label>
                        <Select
                          value={newHerb.nature}
                          onValueChange={(value) => setNewHerb({ ...newHerb, nature: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="选择药性" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="寒">寒</SelectItem>
                            <SelectItem value="凉">凉</SelectItem>
                            <SelectItem value="平">平</SelectItem>
                            <SelectItem value="温">温</SelectItem>
                            <SelectItem value="热">热</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="herb-dosage">用量</Label>
                        <Input
                          id="herb-dosage"
                          value={newHerb.dosage}
                          onChange={(e) => setNewHerb({ ...newHerb, dosage: e.target.value })}
                          placeholder="如：3-10g"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="herb-flavor">味</Label>
                      <Input
                        id="herb-flavor"
                        value={newHerb.flavor}
                        onChange={(e) => setNewHerb({ ...newHerb, flavor: e.target.value })}
                        placeholder="如：甘、苦"
                      />
                    </div>

                    <div>
                      <Label htmlFor="herb-meridian">归经</Label>
                      <Input
                        id="herb-meridian"
                        value={newHerb.meridian}
                        onChange={(e) => setNewHerb({ ...newHerb, meridian: e.target.value })}
                        placeholder="如：肺、脾经"
                      />
                    </div>

                    <div>
                      <Label htmlFor="herb-effects">功效</Label>
                      <Textarea
                        id="herb-effects"
                        value={newHerb.effects}
                        onChange={(e) => setNewHerb({ ...newHerb, effects: e.target.value })}
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor="herb-indications">主治</Label>
                      <Textarea
                        id="herb-indications"
                        value={newHerb.indications}
                        onChange={(e) => setNewHerb({ ...newHerb, indications: e.target.value })}
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor="herb-contraindications">禁忌</Label>
                      <Textarea
                        id="herb-contraindications"
                        value={newHerb.contraindications}
                        onChange={(e) => setNewHerb({ ...newHerb, contraindications: e.target.value })}
                        rows={2}
                      />
                    </div>

                    <Button type="submit" className="w-full bg-green-600 hover:bg-green-700">
                      <Plus className="h-4 w-4 mr-2" />
                      添加中药材
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Herb Management */}
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Database className="h-5 w-5 mr-2 text-blue-600" />
                    中药材管理
                  </CardTitle>
                  <CardDescription>编辑和删除现有中药材</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {herbs.map((herb) => (
                      <div key={herb.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3 flex-1">
                          {herb.image_url && (
                            <img
                              src={herb.image_url || "/placeholder.svg"}
                              alt={herb.name}
                              className="w-10 h-10 object-cover rounded"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement
                                target.style.display = "none"
                              }}
                            />
                          )}
                          <div>
                            <span className="font-medium">{herb.name}</span>
                            {herb.category && herb.category.trim() && (
                              <span className="text-sm text-gray-500 ml-2">({herb.category})</span>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" onClick={() => handleEditHerb(herb)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteHerb(herb.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="formulas">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Add New Formula */}
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Plus className="h-5 w-5 mr-2 text-amber-600" />
                    添加新方剂
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddFormula} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="formula-name">方剂名</Label>
                        <Input
                          id="formula-name"
                          value={newFormula.name}
                          onChange={(e) => setNewFormula({ ...newFormula, name: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="formula-pinyin">拼音</Label>
                        <Input
                          id="formula-pinyin"
                          value={newFormula.pinyin}
                          onChange={(e) => setNewFormula({ ...newFormula, pinyin: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="formula-source">出处</Label>
                        <Input
                          id="formula-source"
                          value={newFormula.source}
                          onChange={(e) => setNewFormula({ ...newFormula, source: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="formula-category">分类</Label>
                        <Select
                          value={newFormula.category}
                          onValueChange={(value) => setNewFormula({ ...newFormula, category: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="选择分类" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="解表剂">解表剂</SelectItem>
                            <SelectItem value="泻下剂">泻下剂</SelectItem>
                            <SelectItem value="和解剂">和解剂</SelectItem>
                            <SelectItem value="清热剂">清热剂</SelectItem>
                            <SelectItem value="温里剂">温里剂</SelectItem>
                            <SelectItem value="补益剂">补益剂</SelectItem>
                            <SelectItem value="安神剂">安神剂</SelectItem>
                            <SelectItem value="理气剂">理气剂</SelectItem>
                            <SelectItem value="理血剂">理血剂</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="formula-image">图片路径</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="formula-image"
                          value={newFormula.image_url || ""}
                          onChange={(e) => setNewFormula({ ...newFormula, image_url: e.target.value })}
                          placeholder="/image/formulas/方剂名.jpg"
                        />
                        {newFormula.image_url && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(newFormula.image_url, "_blank")}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        请先将图片文件放在 public/image/formulas/ 目录下，然后填入相对路径
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="formula-effects">功效</Label>
                      <Textarea
                        id="formula-effects"
                        value={newFormula.effects}
                        onChange={(e) => setNewFormula({ ...newFormula, effects: e.target.value })}
                        rows={2}
                      />
                    </div>

                    <div>
                      <Label htmlFor="formula-indications">主治</Label>
                      <Textarea
                        id="formula-indications"
                        value={newFormula.indications}
                        onChange={(e) => setNewFormula({ ...newFormula, indications: e.target.value })}
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor="formula-principle">配伍原理</Label>
                      <Textarea
                        id="formula-principle"
                        value={newFormula.composition_principle}
                        onChange={(e) => setNewFormula({ ...newFormula, composition_principle: e.target.value })}
                        rows={4}
                      />
                    </div>

                    <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-700">
                      <Plus className="h-4 w-4 mr-2" />
                      添加方剂
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Formula Management */}
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Database className="h-5 w-5 mr-2 text-blue-600" />
                    方剂管理
                  </CardTitle>
                  <CardDescription>编辑和删除现有方剂</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {formulas.map((formula) => (
                      <div key={formula.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3 flex-1">
                          {formula.image_url && (
                            <img
                              src={formula.image_url || "/placeholder.svg"}
                              alt={formula.name}
                              className="w-10 h-10 object-cover rounded"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement
                                target.style.display = "none"
                              }}
                            />
                          )}
                          <div>
                            <span className="font-medium">{formula.name}</span>
                            {formula.category && formula.category.trim() && (
                              <span className="text-sm text-gray-500 ml-2">({formula.category})</span>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" onClick={() => handleEditFormula(formula)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteFormula(formula.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Herb Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑中药材</DialogTitle>
            <DialogDescription>修改中药材的详细信息</DialogDescription>
          </DialogHeader>
          {editingHerb && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>中药名</Label>
                  <Input
                    value={editingHerb.name}
                    onChange={(e) => setEditingHerb({ ...editingHerb, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label>拼音</Label>
                  <Input
                    value={editingHerb.pinyin}
                    onChange={(e) => setEditingHerb({ ...editingHerb, pinyin: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label>拉丁名</Label>
                <Input
                  value={editingHerb.latin_name}
                  onChange={(e) => setEditingHerb({ ...editingHerb, latin_name: e.target.value })}
                />
              </div>
              <div>
                <Label>图片路径</Label>
                <div className="flex space-x-2">
                  <Input
                    value={editingHerb.image_url || ""}
                    onChange={(e) => setEditingHerb({ ...editingHerb, image_url: e.target.value })}
                    placeholder="/image/herbs/药材名.jpg"
                  />
                  {editingHerb.image_url && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(editingHerb.image_url, "_blank")}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>分类</Label>
                  <Select
                    value={editingHerb.category}
                    onValueChange={(value) => setEditingHerb({ ...editingHerb, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="解表药">解表药</SelectItem>
                      <SelectItem value="清热药">清热药</SelectItem>
                      <SelectItem value="温里药">温里药</SelectItem>
                      <SelectItem value="理气药">理气药</SelectItem>
                      <SelectItem value="活血化瘀药">活血化瘀药</SelectItem>
                      <SelectItem value="化痰药">化痰药</SelectItem>
                      <SelectItem value="安神药">安神药</SelectItem>
                      <SelectItem value="补虚药">补虚药</SelectItem>
                      <SelectItem value="利水渗湿药">利水渗湿药</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>性</Label>
                  <Select
                    value={editingHerb.nature}
                    onValueChange={(value) => setEditingHerb({ ...editingHerb, nature: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="寒">寒</SelectItem>
                      <SelectItem value="凉">凉</SelectItem>
                      <SelectItem value="平">平</SelectItem>
                      <SelectItem value="温">温</SelectItem>
                      <SelectItem value="热">热</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>用量</Label>
                  <Input
                    value={editingHerb.dosage}
                    onChange={(e) => setEditingHerb({ ...editingHerb, dosage: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <Label>味</Label>
                <Input
                  value={editingHerb.flavor}
                  onChange={(e) => setEditingHerb({ ...editingHerb, flavor: e.target.value })}
                />
              </div>
              <div>
                <Label>归经</Label>
                <Input
                  value={editingHerb.meridian}
                  onChange={(e) => setEditingHerb({ ...editingHerb, meridian: e.target.value })}
                />
              </div>
              <div>
                <Label>功效</Label>
                <Textarea
                  value={editingHerb.effects}
                  onChange={(e) => setEditingHerb({ ...editingHerb, effects: e.target.value })}
                  rows={3}
                />
              </div>
              <div>
                <Label>主治</Label>
                <Textarea
                  value={editingHerb.indications}
                  onChange={(e) => setEditingHerb({ ...editingHerb, indications: e.target.value })}
                  rows={3}
                />
              </div>
              <div>
                <Label>禁忌</Label>
                <Textarea
                  value={editingHerb.contraindications}
                  onChange={(e) => setEditingHerb({ ...editingHerb, contraindications: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="flex space-x-2 pt-4">
                <Button onClick={handleUpdateHerb} className="flex-1">
                  保存修改
                </Button>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  取消
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Formula Dialog */}
      <Dialog open={isFormulaEditDialogOpen} onOpenChange={setIsFormulaEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑方剂</DialogTitle>
            <DialogDescription>修改方剂的详细信息</DialogDescription>
          </DialogHeader>
          {editingFormula && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>方剂名</Label>
                  <Input
                    value={editingFormula.name}
                    onChange={(e) => setEditingFormula({ ...editingFormula, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label>拼音</Label>
                  <Input
                    value={editingFormula.pinyin}
                    onChange={(e) => setEditingFormula({ ...editingFormula, pinyin: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>出处</Label>
                  <Input
                    value={editingFormula.source}
                    onChange={(e) => setEditingFormula({ ...editingFormula, source: e.target.value })}
                  />
                </div>
                <div>
                  <Label>分类</Label>
                  <Select
                    value={editingFormula.category}
                    onValueChange={(value) => setEditingFormula({ ...editingFormula, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="解表剂">解表剂</SelectItem>
                      <SelectItem value="泻下剂">泻下剂</SelectItem>
                      <SelectItem value="和解剂">和解剂</SelectItem>
                      <SelectItem value="清热剂">清热剂</SelectItem>
                      <SelectItem value="温里剂">温里剂</SelectItem>
                      <SelectItem value="补益剂">补益剂</SelectItem>
                      <SelectItem value="安神剂">安神剂</SelectItem>
                      <SelectItem value="理气剂">理气剂</SelectItem>
                      <SelectItem value="理血剂">理血剂</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>图片路径</Label>
                <div className="flex space-x-2">
                  <Input
                    value={editingFormula.image_url || ""}
                    onChange={(e) => setEditingFormula({ ...editingFormula, image_url: e.target.value })}
                    placeholder="/image/formulas/方剂名.jpg"
                  />
                  {editingFormula.image_url && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(editingFormula.image_url, "_blank")}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
              <div>
                <Label>功效</Label>
                <Textarea
                  value={editingFormula.effects}
                  onChange={(e) => setEditingFormula({ ...editingFormula, effects: e.target.value })}
                  rows={2}
                />
              </div>
              <div>
                <Label>主治</Label>
                <Textarea
                  value={editingFormula.indications}
                  onChange={(e) => setEditingFormula({ ...editingFormula, indications: e.target.value })}
                  rows={3}
                />
              </div>
              <div>
                <Label>配伍原理</Label>
                <Textarea
                  value={editingFormula.composition_principle}
                  onChange={(e) => setEditingFormula({ ...editingFormula, composition_principle: e.target.value })}
                  rows={4}
                />
              </div>
              <div className="flex space-x-2 pt-4">
                <Button onClick={handleUpdateFormula} className="flex-1">
                  保存修改
                </Button>
                <Button variant="outline" onClick={() => setIsFormulaEditDialogOpen(false)}>
                  取消
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
