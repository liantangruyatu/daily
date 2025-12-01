"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Target, BookOpen, Brain, Clock } from "lucide-react"

interface AnalyticsData {
  totalMistakes: number
  totalPractices: number
  averageMastery: number
  courseStats: Array<{
    course_name: string
    mistake_count: number
    avg_mastery: number
  }>
  knowledgePointStats: Array<{
    knowledge_point_name: string
    course_name: string
    mistake_count: number
    avg_mastery: number
  }>
  difficultyStats: Array<{
    difficulty_level: string
    count: number
    avg_mastery: number
  }>
  recentProgress: Array<{
    date: string
    correct_rate: number
  }>
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/analytics")
      if (!response.ok) {
        throw new Error("Failed to fetch analytics")
      }
      const data = await response.json()
      setAnalytics(data)
    } catch (error) {
      console.error("Failed to fetch analytics:", error)
      // 如果API失败，可以显示错误信息或使用备用数据
      setAnalytics(null)
    } finally {
      setLoading(false)
    }
  }

  const getDifficultyText = (level: string) => {
    switch (level) {
      case "easy":
        return "简单"
      case "medium":
        return "中等"
      case "hard":
        return "困难"
      default:
        return "未知"
    }
  }

  const getMasteryColor = (level: number) => {
    if (level >= 80) return "text-green-600"
    if (level >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getMasteryBgColor = (level: number) => {
    if (level >= 80) return "bg-green-100"
    if (level >= 60) return "bg-yellow-100"
    return "bg-red-100"
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-500">加载分析数据中...</p>
      </div>
    )
  }

  if (!analytics) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <p className="text-gray-500">暂无分析数据</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* 总体统计 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总错题数</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalMistakes}</div>
            <p className="text-xs text-muted-foreground">已录入错题</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">练习次数</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalPractices}</div>
            <p className="text-xs text-muted-foreground">累计练习</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">平均掌握度</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getMasteryColor(analytics.averageMastery)}`}>
              {analytics.averageMastery}%
            </div>
            <Progress value={analytics.averageMastery} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* 课程分析 */}
      <Card>
        <CardHeader>
          <CardTitle>课程掌握情况</CardTitle>
          <CardDescription>各课程错题数量和掌握度分析</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.courseStats.map((course, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <Badge variant="outline">{course.course_name}</Badge>
                  <div className="text-sm text-gray-600">{course.mistake_count} 道错题</div>
                </div>
                <div className="flex items-center gap-4">
                  <div className={`text-sm font-medium ${getMasteryColor(course.avg_mastery)}`}>
                    {course.avg_mastery}%
                  </div>
                  <Progress value={course.avg_mastery} className="w-24" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 知识点分析 */}
      <Card>
        <CardHeader>
          <CardTitle>薄弱知识点分析</CardTitle>
          <CardDescription>需要重点关注的知识点</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {analytics.knowledgePointStats
              .sort((a, b) => a.avg_mastery - b.avg_mastery)
              .map((kp, index) => (
                <div key={index} className={`p-4 rounded-lg ${getMasteryBgColor(kp.avg_mastery)}`}>
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{kp.knowledge_point_name}</span>
                        <Badge variant="secondary" className="text-xs">
                          {kp.course_name}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">{kp.mistake_count} 道错题</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${getMasteryColor(kp.avg_mastery)}`}>{kp.avg_mastery}%</div>
                      <div className="text-xs text-gray-500">
                        {kp.avg_mastery < 60 ? "需要加强" : kp.avg_mastery < 80 ? "继续努力" : "掌握良好"}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* 难度分析 */}
      <Card>
        <CardHeader>
          <CardTitle>难度分布分析</CardTitle>
          <CardDescription>不同难度错题的掌握情况</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.difficultyStats.map((diff, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <Badge
                    className={
                      diff.difficulty_level === "easy"
                        ? "bg-green-100 text-green-800"
                        : diff.difficulty_level === "medium"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                    }
                  >
                    {getDifficultyText(diff.difficulty_level)}
                  </Badge>
                  <div className="text-sm text-gray-600">{diff.count} 道题目</div>
                </div>
                <div className="flex items-center gap-4">
                  <div className={`text-sm font-medium ${getMasteryColor(diff.avg_mastery)}`}>{diff.avg_mastery}%</div>
                  <Progress value={diff.avg_mastery} className="w-24" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 学习建议 */}
      <Card>
        <CardHeader>
          <CardTitle>学习建议</CardTitle>
          <CardDescription>基于你的学习数据提供个性化建议</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
              <Brain className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900">重点关注薄弱知识点</h4>
                <p className="text-sm text-blue-700 mt-1">建议优先练习掌握度低于60%的知识点，特别是代数相关题目</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
              <Target className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-green-900">保持练习频率</h4>
                <p className="text-sm text-green-700 mt-1">建议每天练习5-10道错题，保持学习的连续性</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-yellow-50 rounded-lg">
              <Clock className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-900">定期复习</h4>
                <p className="text-sm text-yellow-700 mt-1">对于掌握度较高的题目，建议每周复习一次以巩固记忆</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
