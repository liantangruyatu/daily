"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { AlertCircle, CheckCircle, Loader2, Stethoscope, Coffee, Sparkles } from "lucide-react"
import Header from "@/components/header"

export default function AITestPage() {
  const [isTestingConnection, setIsTestingConnection] = useState(false)
  const [connectionResult, setConnectionResult] = useState<any>(null)
  const [connectionError, setConnectionError] = useState("")

  const [isTestingFormula, setIsTestingFormula] = useState(false)
  const [formulaResult, setFormulaResult] = useState<any>(null)
  const [formulaError, setFormulaError] = useState("")

  const [isTestingDiagnosis, setIsTestingDiagnosis] = useState(false)
  const [diagnosisResult, setDiagnosisResult] = useState<any>(null)
  const [diagnosisError, setDiagnosisError] = useState("")

  const [isTestingTea, setIsTestingTea] = useState(false)
  const [teaResult, setTeaResult] = useState<any>(null)
  const [teaError, setTeaError] = useState("")

  // 测试 AI 连接状态
  const testConnection = async () => {
    setIsTestingConnection(true)
    setConnectionResult(null)
    setConnectionError("")

    try {
      const response = await fetch("/api/admin/ai-status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      setConnectionResult(result)
    } catch (error) {
      console.error("连接测试失败:", error)
      setConnectionError(error instanceof Error ? error.message : "连接测试失败")
    } finally {
      setIsTestingConnection(false)
    }
  }

  // 测试方剂评价功能
  const testFormulaEvaluation = async () => {
    setIsTestingFormula(true)
    setFormulaResult(null)
    setFormulaError("")

    const testData = {
      name: "测试方剂",
      description: "用于测试AI评价功能",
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
          herbId: 4,
          herbName: "甘草",
          role: "使药",
          dosage: "6g",
        },
      ],
    }

    try {
      const response = await fetch("/api/ai/evaluate-formula", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(testData),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      setFormulaResult(result)
    } catch (error) {
      console.error("方剂评价测试失败:", error)
      setFormulaError(error instanceof Error ? error.message : "方剂评价测试失败")
    } finally {
      setIsTestingFormula(false)
    }
  }

  // 测试病症诊疗功能
  const testDiagnosis = async () => {
    setIsTestingDiagnosis(true)
    setDiagnosisResult(null)
    setDiagnosisError("")

    const testData = {
      symptoms: "头痛头晕，伴有恶心，持续2天，疼痛位置在太阳穴附近",
      age: "35岁",
      gender: "女",
      medicalHistory: "无特殊病史",
    }

    try {
      const response = await fetch("/api/ai/diagnosis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(testData),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      setDiagnosisResult(result)
    } catch (error) {
      console.error("病症诊疗测试失败:", error)
      setDiagnosisError(error instanceof Error ? error.message : "病症诊疗测试失败")
    } finally {
      setIsTestingDiagnosis(false)
    }
  }

  // 测试药饮推荐功能
  const testTeaRecommendation = async () => {
    setIsTestingTea(true)
    setTeaResult(null)
    setTeaError("")

    const testData = {
      discomfort: "失眠多梦，入睡困难，睡眠质量差",
      constitution: "阴虚质",
      lifestyle: "工作压力大，经常熬夜，饮食不规律",
    }

    try {
      const response = await fetch("/api/ai/tea-recommendation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(testData),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      setTeaResult(result)
    } catch (error) {
      console.error("药饮推荐测试失败:", error)
      setTeaError(error instanceof Error ? error.message : "药饮推荐测试失败")
    } finally {
      setIsTestingTea(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Header currentPage="admin" />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">AI功能测试</h1>
          <p className="text-xl text-gray-600">测试各项AI功能的连接状态和响应效果</p>
        </div>

        <div className="grid gap-8">
          {/* AI连接状态测试 */}
          <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
              <CardTitle className="flex items-center text-blue-900">
                <Sparkles className="h-5 w-5 mr-2" />
                AI连接状态测试
              </CardTitle>
              <CardDescription className="text-blue-700">测试与DMX API的连接状态</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4 mb-4">
                <Button
                  onClick={testConnection}
                  disabled={isTestingConnection}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isTestingConnection ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      测试中...
                    </>
                  ) : (
                    "测试连接"
                  )}
                </Button>
              </div>

              {connectionError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                    <span className="text-red-700 font-medium">连接失败</span>
                  </div>
                  <p className="text-red-600 mt-2 text-sm">{connectionError}</p>
                </div>
              )}

              {connectionResult && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                    <span className="text-green-700 font-medium">连接成功</span>
                    <Badge className="ml-2 bg-green-100 text-green-800">{connectionResult.model}</Badge>
                  </div>
                  <p className="text-green-600 text-sm mb-2">
                    <strong>AI响应:</strong> {connectionResult.response}
                  </p>
                  <p className="text-green-600 text-xs">
                    测试时间: {new Date(connectionResult.timestamp).toLocaleString()}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 方剂评价功能测试 */}
          <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-t-lg">
              <CardTitle className="flex items-center text-purple-900">
                <Sparkles className="h-5 w-5 mr-2" />
                方剂评价功能测试
              </CardTitle>
              <CardDescription className="text-purple-700">测试智能配伍评价功能</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4 mb-4">
                <Button
                  onClick={testFormulaEvaluation}
                  disabled={isTestingFormula}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {isTestingFormula ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      评价中...
                    </>
                  ) : (
                    "测试方剂评价"
                  )}
                </Button>
              </div>

              {formulaError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                    <span className="text-red-700 font-medium">评价失败</span>
                  </div>
                  <p className="text-red-600 mt-2 text-sm">{formulaError}</p>
                </div>
              )}

              {formulaResult && (
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center mb-3">
                    <CheckCircle className="h-5 w-5 text-purple-500 mr-2" />
                    <span className="text-purple-700 font-medium">评价成功</span>
                    <Badge className="ml-2 bg-purple-100 text-purple-800">评分: {formulaResult.score}/10</Badge>
                    {formulaResult.aiPowered && <Badge className="ml-2 bg-green-100 text-green-800">AI分析</Badge>}
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <strong className="text-purple-800">分析:</strong>
                      <p className="text-purple-600 mt-1">{formulaResult.analysis?.substring(0, 200)}...</p>
                    </div>
                    {formulaResult.suggestions?.length > 0 && (
                      <div>
                        <strong className="text-purple-800">建议数量:</strong>
                        <span className="text-purple-600 ml-1">{formulaResult.suggestions.length}条</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 病症诊疗功能测试 */}
          <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-t-lg">
              <CardTitle className="flex items-center text-emerald-900">
                <Stethoscope className="h-5 w-5 mr-2" />
                病症诊疗功能测试
              </CardTitle>
              <CardDescription className="text-emerald-700">测试AI病症诊疗功能</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4 mb-4">
                <Button
                  onClick={testDiagnosis}
                  disabled={isTestingDiagnosis}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {isTestingDiagnosis ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      诊疗中...
                    </>
                  ) : (
                    "测试病症诊疗"
                  )}
                </Button>
              </div>

              {diagnosisError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                    <span className="text-red-700 font-medium">诊疗失败</span>
                  </div>
                  <p className="text-red-600 mt-2 text-sm">{diagnosisError}</p>
                </div>
              )}

              {diagnosisResult && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <div className="flex items-center mb-3">
                    <CheckCircle className="h-5 w-5 text-emerald-500 mr-2" />
                    <span className="text-emerald-700 font-medium">诊疗成功</span>
                    {diagnosisResult.aiPowered && <Badge className="ml-2 bg-green-100 text-green-800">AI诊疗</Badge>}
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <strong className="text-emerald-800">诊断:</strong>
                      <p className="text-emerald-600 mt-1">{diagnosisResult.diagnosis?.substring(0, 150)}...</p>
                    </div>
                    <div>
                      <strong className="text-emerald-800">推荐方剂:</strong>
                      <span className="text-emerald-600 ml-1">{diagnosisResult.formula?.name}</span>
                    </div>
                    <div>
                      <strong className="text-emerald-800">药物组成:</strong>
                      <span className="text-emerald-600 ml-1">
                        {diagnosisResult.formula?.composition?.slice(0, 3).join("、")}等
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 药饮推荐功能测试 */}
          <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-t-lg">
              <CardTitle className="flex items-center text-amber-900">
                <Coffee className="h-5 w-5 mr-2" />
                药饮推荐功能测试
              </CardTitle>
              <CardDescription className="text-amber-700">测试AI药饮推荐功能</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4 mb-4">
                <Button
                  onClick={testTeaRecommendation}
                  disabled={isTestingTea}
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  {isTestingTea ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      推荐中...
                    </>
                  ) : (
                    "测试药饮推荐"
                  )}
                </Button>
              </div>

              {teaError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                    <span className="text-red-700 font-medium">推荐失败</span>
                  </div>
                  <p className="text-red-600 mt-2 text-sm">{teaError}</p>
                </div>
              )}

              {teaResult && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-center mb-3">
                    <CheckCircle className="h-5 w-5 text-amber-500 mr-2" />
                    <span className="text-amber-700 font-medium">推荐成功</span>
                    {teaResult.aiPowered && <Badge className="ml-2 bg-green-100 text-green-800">AI推荐</Badge>}
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <strong className="text-amber-800">茶饮名称:</strong>
                      <span className="text-amber-600 ml-1">{teaResult.name}</span>
                    </div>
                    <div>
                      <strong className="text-amber-800">主要功效:</strong>
                      <p className="text-amber-600 mt-1">{teaResult.effects}</p>
                    </div>
                    <div>
                      <strong className="text-amber-800">药材组成:</strong>
                      <span className="text-amber-600 ml-1">{teaResult.ingredients?.slice(0, 4).join("、")}等</span>
                    </div>
                    <div>
                      <strong className="text-amber-800">调理周期:</strong>
                      <span className="text-amber-600 ml-1">{teaResult.duration?.substring(0, 50)}...</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 测试说明 */}
          <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-gray-900">测试说明</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3 text-sm text-gray-600">
                <p>
                  <strong>AI连接状态测试:</strong> 验证与DMX API的基础连接是否正常
                </p>
                <p>
                  <strong>方剂评价功能测试:</strong> 使用预设的测试方剂（人参+甘草）测试配伍评价功能
                </p>
                <p>
                  <strong>病症诊疗功能测试:</strong> 使用头痛症状测试AI诊疗和方药推荐功能
                </p>
                <p>
                  <strong>药饮推荐功能测试:</strong> 使用失眠症状测试AI药饮推荐功能
                </p>
                <Separator className="my-3" />
                <p className="text-xs text-gray-500">
                  💡 如果某项测试失败，系统会自动使用基础逻辑作为备用方案，确保功能正常运行
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
