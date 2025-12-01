"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, Brain, Target, TrendingUp } from "lucide-react"
import MistakeForm from "./components/mistake-form"
import MistakeList from "./components/mistake-list"
import PracticeMode from "./components/practice-mode"
import Analytics from "./components/analytics"

export default function HomePage() {
  const [stats, setStats] = useState({
    totalMistakes: 0,
    totalPractices: 0,
    averageMastery: 0,
    weakPoints: 0,
  })

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/stats")
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      } else {
        console.error("Failed to fetch stats")
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">错题管理系统</h1>
          <p className="text-gray-600">智能管理错题，针对性练习，提升学习效率</p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总错题数</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalMistakes}</div>
              <p className="text-xs text-muted-foreground">已录入错题</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">练习次数</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalPractices}</div>
              <p className="text-xs text-muted-foreground">累计练习</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">平均掌握度</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageMastery}%</div>
              <p className="text-xs text-muted-foreground">整体掌握情况</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">薄弱知识点</CardTitle>
              <Brain className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.weakPoints}</div>
              <p className="text-xs text-muted-foreground">需要加强</p>
            </CardContent>
          </Card>
        </div>

        {/* 主要功能区域 */}
        <Tabs defaultValue="mistakes" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="mistakes">错题管理</TabsTrigger>
            <TabsTrigger value="add">录入错题</TabsTrigger>
            <TabsTrigger value="practice">练习模式</TabsTrigger>
            <TabsTrigger value="analytics">数据分析</TabsTrigger>
          </TabsList>

          <TabsContent value="mistakes">
            <MistakeList />
          </TabsContent>

          <TabsContent value="add">
            <MistakeForm />
          </TabsContent>

          <TabsContent value="practice">
            <PracticeMode />
          </TabsContent>

          <TabsContent value="analytics">
            <Analytics />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
