"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Lightbulb, ArrowRight } from "lucide-react"

interface Mistake {
  id: number
  course_name: string
  knowledge_point_name: string
  question: string
  correct_answer: string
  difficulty_level: string
  mastery_level: number
  practice_count?: number
}

interface RecommendationsProps {
  mistakeId: number
  onSelectMistake?: (mistake: Mistake) => void
}

export default function Recommendations({ mistakeId, onSelectMistake }: RecommendationsProps) {
  const [recommendations, setRecommendations] = useState<Mistake[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRecommendations()
  }, [mistakeId])

  const fetchRecommendations = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/recommendations?mistakeId=${mistakeId}`)
      if (response.ok) {
        const data = await response.json()
        setRecommendations(data)
      }
    } catch (error) {
      console.error("Failed to fetch recommendations:", error)
    } finally {
      setLoading(false)
    }
  }

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case "easy":
        return "bg-green-100 text-green-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "hard":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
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

  if (loading) {
    return (
      <Card>
        <CardContent className="text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-500">加载推荐题目...</p>
        </CardContent>
      </Card>
    )
  }

  if (recommendations.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-4">
          <Lightbulb className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-500">暂无相似题目推荐</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            相似题推荐
          </div>
          <Button variant="ghost" size="sm" onClick={fetchRecommendations}>
            刷新推荐
          </Button>
        </div>
        <CardDescription>基于知识点和难度为你推荐相似的练习题目</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recommendations.map((mistake) => (
            <div key={mistake.id} className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {mistake.course_name}
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    {mistake.knowledge_point_name}
                  </Badge>
                  <Badge className={`text-xs ${getDifficultyColor(mistake.difficulty_level)}`}>
                    {getDifficultyText(mistake.difficulty_level)}
                  </Badge>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500">掌握度</div>
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-medium">{mistake.mastery_level}%</span>
                    <Progress value={mistake.mastery_level} className="w-12 h-1" />
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-700 mb-2 line-clamp-2">{mistake.question}</p>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span>练习 {mistake.practice_count || 0} 次</span>
                  <span>•</span>
                  <span>
                    {mistake.mastery_level < 40 ? "急需加强" : mistake.mastery_level < 70 ? "需要练习" : "基本掌握"}
                  </span>
                </div>
                <Button size="sm" variant="ghost" onClick={() => onSelectMistake?.(mistake)} className="text-xs">
                  练习此题
                  <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
