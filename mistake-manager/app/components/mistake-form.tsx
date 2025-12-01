"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

interface Course {
  id: number
  name: string
  description: string
}

interface KnowledgePoint {
  id: number
  course_id: number
  name: string
  description: string
}

export default function MistakeForm() {
  const [courses, setCourses] = useState<Course[]>([])
  const [knowledgePoints, setKnowledgePoints] = useState<KnowledgePoint[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string>("")
  const [formData, setFormData] = useState({
    courseId: "",
    knowledgePointId: "",
    question: "",
    correctAnswer: "",
    myAnswer: "",
    explanation: "",
    difficultyLevel: "medium",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchCourses()
  }, [])

  useEffect(() => {
    if (selectedCourse) {
      fetchKnowledgePoints(selectedCourse)
    }
  }, [selectedCourse])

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/mistakes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        toast({
          title: "成功",
          description: "错题已成功录入！",
        })
        // 重置表单
        setFormData({
          courseId: "",
          knowledgePointId: "",
          question: "",
          correctAnswer: "",
          myAnswer: "",
          explanation: "",
          difficultyLevel: "medium",
        })
        setSelectedCourse("")
      } else {
        throw new Error("Failed to submit")
      }
    } catch (error) {
      toast({
        title: "错误",
        description: "录入失败，请重试",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>录入错题</CardTitle>
        <CardDescription>添加新的错题到系统中，便于后续复习和练习</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="course">课程</Label>
              <Select
                value={selectedCourse}
                onValueChange={(value) => {
                  setSelectedCourse(value)
                  setFormData((prev) => ({ ...prev, courseId: value, knowledgePointId: "" }))
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择课程" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id.toString()}>
                      {course.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="knowledgePoint">知识点</Label>
              <Select
                value={formData.knowledgePointId}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, knowledgePointId: value }))}
                disabled={!selectedCourse}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择知识点" />
                </SelectTrigger>
                <SelectContent>
                  {knowledgePoints.map((kp) => (
                    <SelectItem key={kp.id} value={kp.id.toString()}>
                      {kp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="question">题目</Label>
            <Textarea
              id="question"
              placeholder="请输入题目内容..."
              value={formData.question}
              onChange={(e) => setFormData((prev) => ({ ...prev, question: e.target.value }))}
              className="min-h-[100px]"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="correctAnswer">正确答案</Label>
            <Textarea
              id="correctAnswer"
              placeholder="请输入正确答案..."
              value={formData.correctAnswer}
              onChange={(e) => setFormData((prev) => ({ ...prev, correctAnswer: e.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="myAnswer">我的答案</Label>
            <Textarea
              id="myAnswer"
              placeholder="请输入你的错误答案..."
              value={formData.myAnswer}
              onChange={(e) => setFormData((prev) => ({ ...prev, myAnswer: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="explanation">解析</Label>
            <Textarea
              id="explanation"
              placeholder="请输入题目解析..."
              value={formData.explanation}
              onChange={(e) => setFormData((prev) => ({ ...prev, explanation: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="difficulty">难度等级</Label>
            <Select
              value={formData.difficultyLevel}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, difficultyLevel: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">简单</SelectItem>
                <SelectItem value="medium">中等</SelectItem>
                <SelectItem value="hard">困难</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "录入中..." : "录入错题"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
