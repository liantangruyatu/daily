"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { AlertCircle, CheckCircle, Loader2, Zap, Brain, TestTube } from "lucide-react"
import Header from "@/components/header"

interface AIStatus {
  connected: boolean
  model: string
  responseTime: number
  error?: string
}

interface TestResult {
  success: boolean
  response: string
  duration: number
  error?: string
}

export default function AIStatusPage() {
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null)
  const [testResult, setTestResult] = useState<TestResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isTesting, setIsTesting] = useState(false)

  // 检查 AI 服务状态
  const checkAIStatus = async () => {
    setIsLoading(true)
    try {
      const startTime = Date.now()
      const response = await fetch("/api/admin/ai-status", {
        method: "POST",
      })
      const responseTime = Date.now() - startTime

      if (response.ok) {
        const data = await response.json()
        setAiStatus({
          connected: true,
          model: data.model || "gpt-4o-mini",
          responseTime,
        })
      } else {
        const errorData = await response.json()
        setAiStatus({
          connected: false,
          model: "未知",
          responseTime,
          error: errorData.error || "连接失败",
        })
      }
    } catch (error) {
      setAiStatus({
        connected: false,
        model: "未知",
        responseTime: 0,
        error: error instanceof Error ? error.message : "网络错误",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // 测试方剂评价功能
  const testFormulaEvaluation = async () => {
    setIsTesting(true)
    try {
      const startTime = Date.now()
      const testFormula = {
        name: "测试方剂",
        description: "用于测试AI评价功能的示例方剂",
        compositions: [
          {
            id: "1",
            herbId: 1,
            herbName: "人参",
            role: "君药",
            dosage: "10g",
          },
          {
            id: "2",
            herbId: 2,
            herbName: "白术",
            role: "臣药",
            dosage: "15g",
          },
          {
            id: "3",
            herbId: 4,
            herbName: "甘草",
            role: "使药",
            dosage: "6g",
          },
        ],
      }

      const response = await fetch("/api/ai/evaluate-formula", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(testFormula),
      })

      const duration = Date.now() - startTime

      if (response.ok) {
        const data = await response.json()
        setTestResult({
          success: true,
          response: JSON.stringify(data, null, 2),
          duration,
        })
      } else {
        const errorData = await response.json()
        setTestResult({
          success: false,
          response: JSON.stringify(errorData, null, 2),
          duration,
          error: errorData.error || "评价失败",
        })
      }
    } catch (error) {
      setTestResult({
        success: false,
        response: "",
        duration: 0,
        error: error instanceof Error ? error.message : "测试失败",
      })
    } finally {
      setIsTesting(false)
    }
  }

  // 页面加载时检查状态
  useEffect(() => {
    checkAIStatus()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Header currentPage="admin" />

      <div className="container mx-auto px-4 py-8">
        {/* 页面标题 */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <Brain className="h-8 w-8 text-indigo-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">AI 服务状态</h1>
          </div>
          <p className="text-xl text-gray-600">DMX API 连接状态和功能测试</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* AI 服务状态 */}
          <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-t-lg">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center text-indigo-900">
                    <Zap className="h-5 w-5 mr-2" />
                    DMX API 状态
                  </CardTitle>
                  <CardDescription className="text-indigo-700">检查 AI 服务连接状态</CardDescription>
                </div>
                <Button
                  onClick={checkAIStatus}
                  disabled={isLoading}
                  size="sm"
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                      检查中
                    </>
                  ) : (
                    "刷新状态"
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {!aiStatus ? (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-indigo-500" />
                  <p className="text-gray-500">正在检查 AI 服务状态...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* 连接状态 */}
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-700">连接状态</span>
                    <Badge
                      variant={aiStatus.connected ? "default" : "destructive"}
                      className={
                        aiStatus.connected
                          ? "bg-green-100 text-green-800 border-green-200"
                          : "bg-red-100 text-red-800 border-red-200"
                      }
                    >
                      {aiStatus.connected ? (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          已连接
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3 w-3 mr-1" />
                          连接失败
                        </>
                      )}
                    </Badge>
                  </div>

                  <Separator />

                  {/* 模型信息 */}
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-700">使用模型</span>
                    <span className="text-gray-600">{aiStatus.model}</span>
                  </div>

                  {/* 响应时间 */}
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-700">响应时间</span>
                    <span className="text-gray-600">{aiStatus.responseTime}ms</span>
                  </div>

                  {/* API Key 状态 */}
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-700">API Key</span>
                    <span className="text-gray-600 font-mono text-sm">sk-Jo7v...n2qPWBg</span>
                  </div>

                  {/* 错误信息 */}
                  {aiStatus.error && (
                    <>
                      <Separator />
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <div className="flex items-center mb-2">
                          <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                          <span className="font-medium text-red-800">错误信息</span>
                        </div>
                        <p className="text-sm text-red-700">{aiStatus.error}</p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 功能测试 */}
          <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-lg">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center text-emerald-900">
                    <TestTube className="h-5 w-5 mr-2" />
                    功能测试
                  </CardTitle>
                  <CardDescription className="text-emerald-700">测试方剂评价功能</CardDescription>
                </div>
                <Button
                  onClick={testFormulaEvaluation}
                  disabled={isTesting || !aiStatus?.connected}
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {isTesting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                      测试中
                    </>
                  ) : (
                    "开始测试"
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {!testResult ? (
                <div className="text-center py-8">
                  <TestTube className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-500 mb-4">点击"开始测试"测试方剂评价功能</p>
                  <p className="text-sm text-gray-400">将使用示例方剂进行 AI 评价测试</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* 测试结果状态 */}
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-700">测试结果</span>
                    <Badge
                      variant={testResult.success ? "default" : "destructive"}
                      className={
                        testResult.success
                          ? "bg-green-100 text-green-800 border-green-200"
                          : "bg-red-100 text-red-800 border-red-200"
                      }
                    >
                      {testResult.success ? (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          测试通过
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3 w-3 mr-1" />
                          测试失败
                        </>
                      )}
                    </Badge>
                  </div>

                  <Separator />

                  {/* 响应时间 */}
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-700">响应时间</span>
                    <span className="text-gray-600">{testResult.duration}ms</span>
                  </div>

                  {/* 错误信息 */}
                  {testResult.error && (
                    <>
                      <Separator />
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <div className="flex items-center mb-2">
                          <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                          <span className="font-medium text-red-800">错误信息</span>
                        </div>
                        <p className="text-sm text-red-700">{testResult.error}</p>
                      </div>
                    </>
                  )}

                  {/* 响应内容 */}
                  {testResult.response && (
                    <>
                      <Separator />
                      <div>
                        <h4 className="font-medium text-gray-700 mb-2">响应内容</h4>
                        <div className="bg-gray-50 border rounded-lg p-3 max-h-64 overflow-y-auto">
                          <pre className="text-xs text-gray-600 whitespace-pre-wrap">{testResult.response}</pre>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 使用说明 */}
        <Card className="mt-8 shadow-lg border-0 bg-white/70 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-t-lg">
            <CardTitle className="text-purple-900">使用说明</CardTitle>
            <CardDescription className="text-purple-700">DMX API 集成说明</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">API 配置</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• API 地址：https://api.dmxapi.com/v1</li>
                  <li>• 使用模型：gpt-4o-mini</li>
                  <li>• 最大令牌：1500</li>
                  <li>• 温度设置：0.3（提高准确性）</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">功能特点</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• 智能方剂配伍评价</li>
                  <li>• 君臣佐使理论分析</li>
                  <li>• 配伍禁忌检查</li>
                  <li>• 个性化优化建议</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
