"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { BookOpen, Brain, Clock, Target } from "lucide-react"
import SinglePractice from "./single-practice"

interface Mistake {
  id: number
  course_name: string
  knowledge_point_name: string
  question: string
  correct_answer: string
  my_answer: string
  explanation: string
  difficulty_level: string
  mastery_level: number
  practice_count: number
  last_practiced: string
  created_at: string
}

interface Course {
  id: number
  name: string
}

interface KnowledgePoint {
  id: number
  name: string
}

export default function MistakeList() {
  const [mistakes, setMistakes] = useState<Mistake[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [knowledgePoints, setKnowledgePoints] = useState<KnowledgePoint[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string>("all")
  const [selectedKnowledgePoint, setSelectedKnowledgePoint] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const [practiceMode, setPracticeMode] = useState(false)
  const [selectedMistake, setSelectedMistake] = useState<Mistake | null>(null)

  useEffect(() => {
    fetchCourses()
    fetchMistakes()
  }, [])

  useEffect(() => {
    if (selectedCourse !== "all") {
      fetchKnowledgePoints(selectedCourse)
    }
  }, [selectedCourse])

  useEffect(() => {
    fetchMistakes()
  }, [selectedCourse, selectedKnowledgePoint])

  const fetchCourses = async () => {
    try {
      const response = await fetch("/api/courses")
      const data = await response.json()
      setCourses(data)
    } catch (error) {
      console.error("Failed to fetch courses:", error)
    }
  }

  const fetchKnowledgePoints = async (courseId: string) => {
    try {
      const response = await fetch(`/api/knowledge-points?courseId=${courseId}`)
      const data = await response.json()
      setKnowledgePoints(data)
    } catch (error) {
      console.error("Failed to fetch knowledge points:", error)
    }
  }

  const fetchMistakes = async () => {
    setLoading(true)
    try {
      let url = "/api/mistakes"
      const params = new URLSearchParams()

      if (selectedCourse !== "all") params.append("courseId", selectedCourse)
      if (selectedKnowledgePoint !== "all") params.append("knowledgePointId", selectedKnowledgePoint)

      if (params.toString()) {
        url += `?${params.toString()}`
      }

      const response = await fetch(url)
      const data = await response.json()
      setMistakes(data)
    } catch (error) {
      console.error("Failed to fetch mistakes:", error)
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

  const getMasteryColor = (level: number) => {
    if (level >= 80) return "text-green-600"
    if (level >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const startPractice = (mistake: Mistake) => {
    setSelectedMistake(mistake)
    setPracticeMode(true)
  }

  const handlePracticeComplete = (isCorrect: boolean) => {
    // 练习完成后刷新错题列表
    fetchMistakes()
  }

  const handleBackToList = () => {
    setPracticeMode(false)
    setSelectedMistake(null)
  }

  if (practiceMode && selectedMistake) {
    return <SinglePractice mistake={selectedMistake} onBack={handleBackToList} onComplete={handlePracticeComplete} />
  }

  return (
    <div className="space-y-6">
      {/* 筛选器 */}
      <Card>
        <CardHeader>
          <CardTitle>筛选错题</CardTitle>
          <CardDescription>按课程和知识点筛选错题</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger>
                <SelectValue placeholder="选择课程" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部课程</SelectItem>
                {courses.map((course) => (
                  <SelectItem key={course.id} value={course.id.toString()}>
                    {course.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={selectedKnowledgePoint}
              onValueChange={setSelectedKnowledgePoint}
              disabled={selectedCourse === "all"}
            >
              <SelectTrigger>
                <SelectValue placeholder="选择知识点" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部知识点</SelectItem>
                {knowledgePoints.map((kp) => (
                  <SelectItem key={kp.id} value={kp.id.toString()}>
                    {kp.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button onClick={fetchMistakes} variant="outline">
              刷新列表
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 错题列表 */}
      <div className="grid gap-6">
        {loading ? (
          <div className="text-center py-8">加载中...</div>
        ) : mistakes.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">暂无错题数据</p>
            </CardContent>
          </Card>
        ) : (
          mistakes.map((mistake) => (
            <Card key={mistake.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{mistake.course_name}</Badge>
                      <Badge variant="secondary">{mistake.knowledge_point_name}</Badge>
                      <Badge className={getDifficultyColor(mistake.difficulty_level)}>
                        {getDifficultyText(mistake.difficulty_level)}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{mistake.question}</CardTitle>
                  </div>
                  <div className="text-right space-y-1">
                    <div className={`text-sm font-medium ${getMasteryColor(mistake.mastery_level)}`}>
                      掌握度: {mistake.mastery_level}%
                    </div>
                    <Progress value={mistake.mastery_level} className="w-20" />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-green-600" />
                      <span className="font-medium text-green-600">正确答案</span>
                    </div>
                    <p className="text-sm bg-green-50 p-3 rounded-lg">{mistake.correct_answer}</p>
                  </div>

                  {mistake.my_answer && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Brain className="h-4 w-4 text-red-600" />
                        <span className="font-medium text-red-600">我的答案</span>
                      </div>
                      <p className="text-sm bg-red-50 p-3 rounded-lg">{mistake.my_answer}</p>
                    </div>
                  )}
                </div>

                {mistake.explanation && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-blue-600" />
                      <span className="font-medium text-blue-600">解析</span>
                    </div>
                    <p className="text-sm bg-blue-50 p-3 rounded-lg">{mistake.explanation}</p>
                  </div>
                )}

                <div className="flex justify-between items-center pt-4 border-t">
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Target className="h-4 w-4" />
                      <span>练习 {mistake.practice_count} 次</span>
                    </div>
                    {mistake.last_practiced && (
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>最后练习: {new Date(mistake.last_practiced).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                  <Button size="sm" onClick={() => startPractice(mistake)}>
                    开始练习
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
