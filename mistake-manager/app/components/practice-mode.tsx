"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { CheckCircle, XCircle, RotateCcw, Play } from "lucide-react"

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

export default function PracticeMode() {
  const [mistakes, setMistakes] = useState<Mistake[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [userAnswer, setUserAnswer] = useState("")
  const [showAnswer, setShowAnswer] = useState(false)
  const [practiceStarted, setPracticeStarted] = useState(false)
  const [practiceStats, setPracticeStats] = useState({
    correct: 0,
    total: 0,
    startTime: 0,
  })
  const { toast } = useToast()

  useEffect(() => {
    fetchWeakMistakes()
  }, [])

  const fetchWeakMistakes = async () => {
    try {
      // 首先尝试智能推荐API
      const response = await fetch("/api/smart-practice?limit=20")
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()

      // 确保data是数组
      if (Array.isArray(data) && data.length > 0) {
        setMistakes(data.sort(() => Math.random() - 0.5)) // 随机排序
      } else {
        // 如果智能推荐没有数据，使用备用方法
        await fetchBackupMistakes()
      }
    } catch (error) {
      console.error("Failed to fetch smart recommendations:", error)
      // 如果智能推荐失败，使用备用方法
      await fetchBackupMistakes()
    }
  }

  const fetchBackupMistakes = async () => {
    try {
      const response = await fetch("/api/mistakes")
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()

      if (Array.isArray(data)) {
        // 筛选掌握度较低的错题
        const weakMistakes = data.filter((mistake: any) => mistake.mastery_level < 80)
        setMistakes(weakMistakes.sort(() => Math.random() - 0.5)) // 随机排序
      } else {
        console.error("Backup API returned non-array data:", data)
        setMistakes([])
      }
    } catch (error) {
      console.error("Failed to fetch backup mistakes:", error)
      setMistakes([])
    }
  }

  const startPractice = () => {
    setPracticeStarted(true)
    setPracticeStats({
      correct: 0,
      total: 0,
      startTime: Date.now(),
    })
    setCurrentIndex(0)
    setUserAnswer("")
    setShowAnswer(false)
  }

  const submitAnswer = async (isCorrect: boolean) => {
    const timeSpent = Math.floor((Date.now() - practiceStats.startTime) / 1000)

    try {
      await fetch("/api/practice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mistakeId: mistakes[currentIndex].id,
          isCorrect,
          timeSpent,
        }),
      })

      setPracticeStats((prev) => ({
        ...prev,
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
      }))

      toast({
        title: isCorrect ? "回答正确！" : "回答错误",
        description: isCorrect ? "继续保持！" : "查看解析，加深理解",
        variant: isCorrect ? "default" : "destructive",
      })
    } catch (error) {
      console.error("Failed to record practice:", error)
    }
  }

  const nextQuestion = () => {
    if (currentIndex < mistakes.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setUserAnswer("")
      setShowAnswer(false)
      setPracticeStats((prev) => ({ ...prev, startTime: Date.now() }))
    } else {
      // 练习完成
      const accuracy = Math.round((practiceStats.correct / practiceStats.total) * 100)
      toast({
        title: "练习完成！",
        description: `正确率: ${accuracy}%，继续努力！`,
      })
      setPracticeStarted(false)
    }
  }

  const resetPractice = () => {
    setPracticeStarted(false)
    setCurrentIndex(0)
    setUserAnswer("")
    setShowAnswer(false)
    setPracticeStats({ correct: 0, total: 0, startTime: 0 })
    fetchWeakMistakes()
  }

  if (!practiceStarted) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Play className="h-6 w-6" />
            智能练习模式
          </CardTitle>
          <CardDescription>系统将为你推荐掌握度较低的错题进行针对性练习</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center space-y-4">
            <div className="bg-blue-50 p-6 rounded-lg">
              <h3 className="font-semibold text-lg mb-2">准备开始练习</h3>
              <p className="text-gray-600 mb-4">找到 {mistakes.length} 道需要加强的题目</p>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div className="text-center">
                  <div className="font-bold text-2xl text-blue-600">{mistakes.length}</div>
                  <div className="text-gray-500">推荐题目</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-2xl text-red-600">
                    {mistakes.filter((m) => m.mastery_level < 40).length}
                  </div>
                  <div className="text-gray-500">急需加强</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-2xl text-yellow-600">
                    {mistakes.filter((m) => m.mastery_level >= 40 && m.mastery_level < 70).length}
                  </div>
                  <div className="text-gray-500">需要练习</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-2xl text-green-600">
                    {mistakes.filter((m) => m.mastery_level >= 70).length}
                  </div>
                  <div className="text-gray-500">基本掌握</div>
                </div>
              </div>
            </div>

            <Button onClick={startPractice} size="lg" className="w-full">
              开始练习
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (mistakes.length === 0) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="text-center py-8">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">恭喜！</h3>
          <p className="text-gray-600">所有错题掌握度都很好，暂无需要练习的题目</p>
        </CardContent>
      </Card>
    )
  }

  const currentMistake = mistakes[currentIndex]
  const progress = ((currentIndex + 1) / mistakes.length) * 100

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <CardTitle>练习模式</CardTitle>
            <CardDescription>
              题目 {currentIndex + 1} / {mistakes.length}
            </CardDescription>
          </div>
          <div className="text-right space-y-1">
            <div className="text-sm text-gray-500">
              正确率: {practiceStats.total > 0 ? Math.round((practiceStats.correct / practiceStats.total) * 100) : 0}%
            </div>
            <Button variant="outline" size="sm" onClick={resetPractice}>
              <RotateCcw className="h-4 w-4 mr-1" />
              重新开始
            </Button>
          </div>
        </div>
        <Progress value={progress} className="mt-4" />
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline">{currentMistake.course_name}</Badge>
            <Badge variant="secondary">{currentMistake.knowledge_point_name}</Badge>
          </div>

          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="font-semibold mb-2">题目：</h3>
            <p className="text-lg leading-relaxed">{currentMistake.question}</p>
          </div>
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
                  <p>{currentMistake.correct_answer}</p>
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

            {currentMistake.explanation && (
              <div className="space-y-2">
                <h4 className="font-medium text-purple-600">解析：</h4>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <p>{currentMistake.explanation}</p>
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <Button
                onClick={() => {
                  submitAnswer(true)
                  nextQuestion()
                }}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                答对了
              </Button>
              <Button
                onClick={() => {
                  submitAnswer(false)
                  nextQuestion()
                }}
                variant="destructive"
                className="flex-1"
              >
                <XCircle className="h-4 w-4 mr-2" />
                答错了
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
