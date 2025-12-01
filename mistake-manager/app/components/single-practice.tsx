"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { CheckCircle, XCircle, ArrowLeft } from "lucide-react"
import Recommendations from "./recommendations"

interface Mistake {
  id: number
  course_name: string
  knowledge_point_name: string
  question: string
  correct_answer: string
  explanation: string
  difficulty_level: string
  mastery_level: number
}

interface SinglePracticeProps {
  mistake: Mistake
  onBack: () => void
  onComplete?: (isCorrect: boolean) => void
}

export default function SinglePractice({ mistake, onBack, onComplete }: SinglePracticeProps) {
  const [userAnswer, setUserAnswer] = useState("")
  const [showAnswer, setShowAnswer] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [showRecommendations, setShowRecommendations] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    setStartTime(Date.now())
  }, [mistake.id])

  const submitAnswer = async (isCorrect: boolean) => {
    const timeSpent = Math.floor((Date.now() - startTime) / 1000)

    try {
      await fetch("/api/practice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mistakeId: mistake.id,
          isCorrect,
          timeSpent,
        }),
      })

      toast({
        title: isCorrect ? "回答正确！" : "回答错误",
        description: isCorrect ? "继续保持！" : "查看解析，加深理解",
        variant: isCorrect ? "default" : "destructive",
      })

      onComplete?.(isCorrect)
      setShowRecommendations(true)
    } catch (error) {
      console.error("Failed to record practice:", error)
      toast({
        title: "错误",
        description: "记录练习失败",
        variant: "destructive",
      })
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

  const handleRecommendationSelect = (selectedMistake: Mistake) => {
    // 这里可以切换到新的题目
    window.location.reload() // 简单的刷新，实际应该更优雅地处理
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 返回按钮 */}
      <Button variant="outline" onClick={onBack} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        返回错题列表
      </Button>

      {/* 主练习卡片 */}
      <Card>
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
              <CardTitle>单题练习</CardTitle>
              <CardDescription>专注练习这道错题</CardDescription>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">当前掌握度</div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold">{mistake.mastery_level}%</span>
                <Progress value={mistake.mastery_level} className="w-20" />
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="font-semibold mb-2">题目：</h3>
            <p className="text-lg leading-relaxed">{mistake.question}</p>
          </div>

          {!showAnswer ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="font-medium">你的答案：</label>
                <Textarea
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="请输入你的答案..."
                  className="min-h-[120px]"
                />
              </div>

              <div className="flex gap-4">
                <Button onClick={() => setShowAnswer(true)} className="flex-1" disabled={!userAnswer.trim()}>
                  提交答案
                </Button>
                <Button variant="outline" onClick={() => setShowAnswer(true)} className="flex-1">
                  查看答案
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-green-600">正确答案：</h4>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p>{mistake.correct_answer}</p>
                  </div>
                </div>

                {userAnswer && (
                  <div className="space-y-2">
                    <h4 className="font-medium text-blue-600">你的答案：</h4>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p>{userAnswer}</p>
                    </div>
                  </div>
                )}
              </div>

              {mistake.explanation && (
                <div className="space-y-2">
                  <h4 className="font-medium text-purple-600">解析：</h4>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <p>{mistake.explanation}</p>
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <Button onClick={() => submitAnswer(true)} className="flex-1 bg-green-600 hover:bg-green-700">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  答对了
                </Button>
                <Button onClick={() => submitAnswer(false)} variant="destructive" className="flex-1">
                  <XCircle className="h-4 w-4 mr-2" />
                  答错了
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 相似题推荐 */}
      {showRecommendations && (
        <div className="grid md:grid-cols-1 gap-6">
          <Recommendations mistakeId={mistake.id} onSelectMistake={handleRecommendationSelect} />
        </div>
      )}
    </div>
  )
}
