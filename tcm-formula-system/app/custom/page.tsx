"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Plus,
  Trash2,
  Save,
  RotateCcw,
  AlertCircle,
  BookOpen,
  Sparkles,
  Stethoscope,
  Coffee,
  Heart,
  Brain,
  Zap,
} from "lucide-react"
import Header from "@/components/header"

// 中药组成接口定义
interface HerbComposition {
  id: string
  herbId: number
  herbName: string
  role: string
  dosage: string
}

// 基础评价结果接口定义
interface BasicEvaluation {
  score: number
  analysis: string
  suggestions: string[]
  warnings: string[]
  efficacy?: string
  indications?: string
  aiPowered?: boolean
}

// 病症诊疗结果接口
interface DiagnosisResult {
  diagnosis: string
  formula: {
    name: string
    composition: string[]
    dosage: string[]
    preparation: string
    usage: string
  }
  analysis: string
  precautions: string[]
  followUp: string[]
  aiPowered: boolean
}

// 药饮调理结果接口
interface TeaRecommendation {
  name: string
  ingredients: string[]
  preparation: string
  usage: string
  effects: string
  suitableFor: string[]
  contraindications: string[]
  duration: string
  aiPowered: boolean
}

export default function CustomFormulaPage() {
  // 原有状态管理
  const [formulaName, setFormulaName] = useState("")
  const [description, setDescription] = useState("")
  const [compositions, setCompositions] = useState<HerbComposition[]>([])
  const [basicEvaluation, setBasicEvaluation] = useState<BasicEvaluation | null>(null)
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [evaluationError, setEvaluationError] = useState("")

  // 病症诊疗状态
  const [symptoms, setSymptoms] = useState("")
  const [patientAge, setPatientAge] = useState("")
  const [patientGender, setPatientGender] = useState("")
  const [medicalHistory, setMedicalHistory] = useState("")
  const [diagnosisResult, setDiagnosisResult] = useState<DiagnosisResult | null>(null)
  const [isDiagnosing, setIsDiagnosing] = useState(false)
  const [diagnosisError, setDiagnosisError] = useState("")

  // 药饮调理状态
  const [discomfort, setDiscomfort] = useState("")
  const [constitution, setConstitution] = useState("")
  const [lifestyle, setLifestyle] = useState("")
  const [teaRecommendation, setTeaRecommendation] = useState<TeaRecommendation | null>(null)
  const [isRecommending, setIsRecommending] = useState(false)
  const [recommendationError, setRecommendationError] = useState("")

  // 中药材选项数据
  const herbOptions = [
    { id: 1, name: "人参", category: "补虚药" },
    { id: 2, name: "白术", category: "补虚药" },
    { id: 3, name: "茯苓", category: "利水渗湿药" },
    { id: 4, name: "甘草", category: "补虚药" },
    { id: 5, name: "当归", category: "补血药" },
    { id: 6, name: "川芎", category: "活血化瘀药" },
    { id: 7, name: "白芍", category: "补血药" },
    { id: 8, name: "熟地黄", category: "补血药" },
    { id: 9, name: "麻黄", category: "解表药" },
    { id: 10, name: "桂枝", category: "解表药" },
    { id: 11, name: "黄连", category: "清热药" },
    { id: 12, name: "黄芩", category: "清热药" },
    { id: 13, name: "附子", category: "温里药" },
    { id: 14, name: "干姜", category: "温里药" },
    { id: 15, name: "陈皮", category: "理气药" },
    { id: 16, name: "半夏", category: "化痰药" },
    { id: 17, name: "黄芪", category: "补虚药" },
    { id: 18, name: "党参", category: "补虚药" },
    { id: 19, name: "山药", category: "补虚药" },
    { id: 20, name: "薏苡仁", category: "利水渗湿药" },
  ]

  // 君臣佐使选项
  const roleOptions = ["君药", "臣药", "佐药", "使药"]

  // 体质选项
  const constitutionOptions = ["平和质", "气虚质", "阳虚质", "阴虚质", "痰湿质", "湿热质", "血瘀质", "气郁质", "特禀质"]

  // 常见不适症状选项
  const discomfortOptions = [
    "失眠多梦",
    "疲劳乏力",
    "消化不良",
    "便秘",
    "腹泻",
    "头痛头晕",
    "咳嗽痰多",
    "口干舌燥",
    "手脚冰凉",
    "心烦易怒",
    "腰膝酸软",
    "食欲不振",
    "月经不调",
    "更年期症状",
    "免疫力低下",
  ]

  // 添加新的中药组成
  const addComposition = () => {
    const newComposition: HerbComposition = {
      id: Date.now().toString(),
      herbId: 0,
      herbName: "",
      role: "",
      dosage: "",
    }
    setCompositions([...compositions, newComposition])
  }

  // 更新中药组成信息
  const updateComposition = (id: string, field: keyof HerbComposition, value: string | number) => {
    setCompositions(
      compositions.map((comp) => {
        if (comp.id === id) {
          if (field === "herbId") {
            const herb = herbOptions.find((h) => h.id === value)
            return { ...comp, herbId: value as number, herbName: herb?.name || "" }
          }
          return { ...comp, [field]: value }
        }
        return comp
      }),
    )
  }

  // 删除中药组成
  const removeComposition = (id: string) => {
    setCompositions(compositions.filter((comp) => comp.id !== id))
  }

  // 进行基础配伍评价
  const evaluateFormula = async () => {
    if (compositions.length === 0) {
      alert("请先添加中药组成")
      return
    }

    const incompleteCompositions = compositions.filter((comp) => !comp.herbName || !comp.role || !comp.dosage)
    if (incompleteCompositions.length > 0) {
      alert("请完善所有药物的信息（药材、药性、用量）")
      return
    }

    setIsEvaluating(true)
    setEvaluationError("")

    try {
      const response = await fetch("/api/ai/evaluate-formula", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formulaName,
          description,
          compositions,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const evaluation = await response.json()
      setBasicEvaluation(evaluation)
    } catch (error) {
      console.error("基础评价失败:", error)
      setEvaluationError("评价服务暂时不可用，请稍后重试")
    } finally {
      setIsEvaluating(false)
    }
  }

  // 病症诊疗
  const diagnosisSymptoms = async () => {
    if (!symptoms.trim()) {
      alert("请描述具体症状")
      return
    }

    setIsDiagnosing(true)
    setDiagnosisError("")

    try {
      const response = await fetch("/api/ai/diagnosis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          symptoms,
          age: patientAge,
          gender: patientGender,
          medicalHistory,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      setDiagnosisResult(result)
    } catch (error) {
      console.error("病症诊疗失败:", error)
      setDiagnosisError("诊疗服务暂时不可用，请稍后重试")
    } finally {
      setIsDiagnosing(false)
    }
  }

  // 药饮推荐
  const recommendTea = async () => {
    if (!discomfort.trim()) {
      alert("请选择或描述身体不适症状")
      return
    }

    setIsRecommending(true)
    setRecommendationError("")

    try {
      const response = await fetch("/api/ai/tea-recommendation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          discomfort,
          constitution,
          lifestyle,
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      setTeaRecommendation(result)
    } catch (error) {
      console.error("药饮推荐失败:", error)
      setRecommendationError("推荐服务暂时不可用，请稍后重试")
    } finally {
      setIsRecommending(false)
    }
  }

  // 保存方剂
  const saveFormula = async () => {
    if (!formulaName || compositions.length === 0) {
      alert("请填写方剂名称并添加中药组成")
      return
    }

    try {
      const response = await fetch("/api/custom-formulas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formulaName,
          description,
          compositions,
          basicEvaluation,
        }),
      })

      if (response.ok) {
        alert("方剂保存成功！")
      }
    } catch (error) {
      console.error("保存失败:", error)
      alert("保存失败，请重试")
    }
  }

  // 重置表单
  const resetForm = () => {
    setFormulaName("")
    setDescription("")
    setCompositions([])
    setBasicEvaluation(null)
    setEvaluationError("")
  }

  // 重置病症诊疗
  const resetDiagnosis = () => {
    setSymptoms("")
    setPatientAge("")
    setPatientGender("")
    setMedicalHistory("")
    setDiagnosisResult(null)
    setDiagnosisError("")
  }

  // 重置药饮推荐
  const resetTeaRecommendation = () => {
    setDiscomfort("")
    setConstitution("")
    setLifestyle("")
    setTeaRecommendation(null)
    setRecommendationError("")
  }

  // 获取药性角色对应的颜色样式
  const getRoleColor = (role: string) => {
    switch (role) {
      case "君药":
        return "bg-rose-50 text-rose-700 border-rose-200"
      case "臣药":
        return "bg-blue-50 text-blue-700 border-blue-200"
      case "佐药":
        return "bg-emerald-50 text-emerald-700 border-emerald-200"
      case "使药":
        return "bg-purple-50 text-purple-700 border-purple-200"
      default:
        return "bg-gray-50 text-gray-700 border-gray-200"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Header currentPage="custom" />

      <div className="container mx-auto px-4 py-8">
        {/* 页面标题 */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="h-8 w-8 text-indigo-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">AI中医助手</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            集智能配伍、病症诊疗、药饮调理于一体的AI中医辅助平台
          </p>
          <div className="flex items-center justify-center mt-3">
            <BookOpen className="h-4 w-4 text-indigo-500 mr-1" />
            <span className="text-sm text-indigo-600 font-medium">基于传统中医理论 • AI智能分析</span>
          </div>
        </div>

        {/* 功能标签页 */}
        <Tabs defaultValue="formula" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 bg-white/70 backdrop-blur-sm shadow-lg">
            <TabsTrigger value="formula" className="flex items-center space-x-2 data-[state=active]:bg-indigo-100">
              <Sparkles className="h-4 w-4" />
              <span>智能配伍</span>
            </TabsTrigger>
            <TabsTrigger value="diagnosis" className="flex items-center space-x-2 data-[state=active]:bg-emerald-100">
              <Stethoscope className="h-4 w-4" />
              <span>病症诊疗</span>
            </TabsTrigger>
            <TabsTrigger value="tea" className="flex items-center space-x-2 data-[state=active]:bg-amber-100">
              <Coffee className="h-4 w-4" />
              <span>药饮调理</span>
            </TabsTrigger>
          </TabsList>

          {/* 智能配伍标签页 */}
          <TabsContent value="formula">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* 左侧：配伍设计区 */}
              <div className="space-y-6">
                {/* 基本信息卡片 */}
                <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
                  <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-t-lg">
                    <CardTitle className="text-indigo-900">基本信息</CardTitle>
                    <CardDescription className="text-indigo-700">填写方剂的基本信息</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div>
                      <Label htmlFor="formula-name" className="text-gray-700 font-medium">
                        方剂名称
                      </Label>
                      <Input
                        id="formula-name"
                        value={formulaName}
                        onChange={(e) => setFormulaName(e.target.value)}
                        placeholder="请输入方剂名称"
                        className="mt-2 border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
                      />
                    </div>
                    <div>
                      <Label htmlFor="description" className="text-gray-700 font-medium">
                        方剂描述
                      </Label>
                      <Textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="请描述方剂的主要功效和适应症"
                        rows={3}
                        className="mt-2 border-gray-200 focus:border-indigo-400 focus:ring-indigo-400"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* 药物组成卡片 */}
                <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
                  <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-emerald-900">药物组成</CardTitle>
                        <CardDescription className="text-emerald-700">配置方剂中的各味中药</CardDescription>
                      </div>
                      <Button
                        onClick={addComposition}
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        添加中药
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    {compositions.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <BookOpen className="h-8 w-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500 mb-4">暂无药物组成</p>
                        <p className="text-sm text-gray-400">请点击"添加中药"开始配伍设计</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {compositions.map((comp, index) => (
                          <div
                            key={comp.id}
                            className="border border-gray-200 rounded-xl p-4 bg-gradient-to-r from-gray-50 to-slate-50"
                          >
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                                  <span className="text-sm font-bold text-indigo-700">{index + 1}</span>
                                </div>
                                <span className="font-medium text-gray-700">第 {index + 1} 味药</span>
                                {comp.role && (
                                  <Badge variant="outline" className={`text-xs ${getRoleColor(comp.role)}`}>
                                    {comp.role}
                                  </Badge>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeComposition(comp.id)}
                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label className="text-sm font-medium text-gray-600">中药材</Label>
                                <Select
                                  value={comp.herbId.toString()}
                                  onValueChange={(value) =>
                                    updateComposition(comp.id, "herbId", Number.parseInt(value))
                                  }
                                >
                                  <SelectTrigger className="mt-1 border-gray-200">
                                    <SelectValue placeholder="选择中药材" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {herbOptions.map((herb) => (
                                      <SelectItem key={herb.id} value={herb.id.toString()}>
                                        <div className="flex items-center space-x-2">
                                          <span>{herb.name}</span>
                                          <span className="text-xs text-gray-500">({herb.category})</span>
                                        </div>
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-sm font-medium text-gray-600">药性角色</Label>
                                <Select
                                  value={comp.role}
                                  onValueChange={(value) => updateComposition(comp.id, "role", value)}
                                >
                                  <SelectTrigger className="mt-1 border-gray-200">
                                    <SelectValue placeholder="选择药性" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {roleOptions.map((role) => (
                                      <SelectItem key={role} value={role}>
                                        {role}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="col-span-2">
                                <Label className="text-sm font-medium text-gray-600">用量</Label>
                                <Input
                                  value={comp.dosage}
                                  onChange={(e) => updateComposition(comp.id, "dosage", e.target.value)}
                                  placeholder="如：10g"
                                  className="mt-1 border-gray-200"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* 操作按钮 */}
                <div className="flex space-x-4">
                  <Button
                    onClick={evaluateFormula}
                    disabled={isEvaluating || compositions.length === 0}
                    className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-lg"
                    size="lg"
                  >
                    {isEvaluating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        评价分析中...
                      </>
                    ) : (
                      <>
                        <BookOpen className="h-4 w-4 mr-2" />
                        基础配伍评价
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={resetForm}
                    variant="outline"
                    size="lg"
                    className="border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    重置
                  </Button>
                </div>
              </div>

              {/* 右侧：评价结果区 */}
              <div>
                <Card className="sticky top-4 shadow-xl border-0 bg-white/70 backdrop-blur-sm">
                  <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-t-lg">
                    <CardTitle className="flex items-center text-purple-900">
                      <BookOpen className="h-5 w-5 mr-2" />
                      配伍评价结果
                    </CardTitle>
                    <CardDescription className="text-purple-700">基于传统中医理论的配伍分析</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6">
                    {evaluationError ? (
                      <div className="text-center py-8">
                        <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-400" />
                        <p className="text-red-600 mb-4">{evaluationError}</p>
                        <Button
                          onClick={evaluateFormula}
                          variant="outline"
                          size="sm"
                          className="border-red-200 text-red-600 hover:bg-red-50"
                        >
                          重试
                        </Button>
                      </div>
                    ) : !basicEvaluation ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <BookOpen className="h-8 w-8 text-purple-500" />
                        </div>
                        <p className="text-gray-600 mb-2">完成配伍设计后</p>
                        <p className="text-gray-500 mb-4">点击"基础配伍评价"获取专业分析</p>
                        <p className="text-xs text-gray-400">基于传统中医配伍理论</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* 评分显示 */}
                        <div className="text-center">
                          <div className="relative inline-block">
                            <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
                              <span className="text-2xl font-bold text-white">{basicEvaluation.score}</span>
                            </div>
                            <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                              <span className="text-xs font-bold text-yellow-900">分</span>
                            </div>
                            {basicEvaluation.aiPowered && (
                              <div className="absolute -bottom-1 -left-1 w-8 h-4 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center">
                                <span className="text-xs font-bold text-white">AI</span>
                              </div>
                            )}
                          </div>
                          <div className="text-sm text-gray-600">配伍合理性评分</div>
                          <div className="text-xs text-indigo-500 mt-1">
                            {basicEvaluation.aiPowered ? "AI智能分析" : "基础理论分析"} • 满分10分
                          </div>
                        </div>

                        <Separator className="bg-gray-200" />

                        {/* 详细分析 */}
                        <div>
                          <h4 className="font-semibold mb-3 flex items-center text-gray-800">
                            <BookOpen className="h-4 w-4 mr-2 text-indigo-600" />
                            配伍分析
                          </h4>
                          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-100">
                            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                              {basicEvaluation.analysis}
                            </p>
                          </div>
                        </div>

                        {/* 优化建议 */}
                        {basicEvaluation.suggestions.length > 0 && (
                          <div>
                            <h4 className="font-semibold mb-3 text-gray-800">优化建议</h4>
                            <div className="space-y-2">
                              {basicEvaluation.suggestions.map((suggestion, index) => (
                                <div key={index} className="bg-blue-50 rounded-lg p-3 border-l-4 border-blue-400">
                                  <p className="text-sm text-blue-800">{suggestion}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 注意事项 */}
                        {basicEvaluation.warnings.length > 0 && (
                          <div>
                            <h4 className="font-semibold mb-3 text-gray-800">注意事项</h4>
                            <div className="space-y-2">
                              {basicEvaluation.warnings.slice(0, 4).map((warning, index) => (
                                <div key={index} className="bg-amber-50 rounded-lg p-3 border-l-4 border-amber-400">
                                  <p className="text-sm text-amber-800">{warning}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 功效与适应症 */}
                        {(basicEvaluation.efficacy || basicEvaluation.indications) && (
                          <div>
                            <h4 className="font-semibold mb-3 text-gray-800">功效与适应症</h4>
                            <div className="space-y-3">
                              {basicEvaluation.efficacy && (
                                <div className="bg-green-50 rounded-lg p-3 border-l-4 border-green-400">
                                  <h5 className="text-sm font-medium text-green-800 mb-1">主要功效</h5>
                                  <p className="text-sm text-green-700">{basicEvaluation.efficacy}</p>
                                </div>
                              )}
                              {basicEvaluation.indications && (
                                <div className="bg-cyan-50 rounded-lg p-3 border-l-4 border-cyan-400">
                                  <h5 className="text-sm font-medium text-cyan-800 mb-1">适应症</h5>
                                  <p className="text-sm text-cyan-700">{basicEvaluation.indications}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* 保存按钮 */}
                        <Button
                          onClick={saveFormula}
                          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg"
                          size="lg"
                        >
                          <Save className="h-4 w-4 mr-2" />
                          保存方剂
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* 病症诊疗标签页 */}
          <TabsContent value="diagnosis">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* 左侧：症状输入区 */}
              <div className="space-y-6">
                <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
                  <CardHeader className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-t-lg">
                    <CardTitle className="flex items-center text-emerald-900">
                      <Stethoscope className="h-5 w-5 mr-2" />
                      症状描述
                    </CardTitle>
                    <CardDescription className="text-emerald-700">详细描述患者的症状和基本信息</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div>
                      <Label htmlFor="symptoms" className="text-gray-700 font-medium">
                        主要症状 *
                      </Label>
                      <Textarea
                        id="symptoms"
                        value={symptoms}
                        onChange={(e) => setSymptoms(e.target.value)}
                        placeholder="请详细描述症状，如：头痛、发热、咳嗽、胸闷、食欲不振等，包括症状的性质、程度、持续时间等"
                        rows={4}
                        className="mt-2 border-gray-200 focus:border-emerald-400 focus:ring-emerald-400"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="age" className="text-gray-700 font-medium">
                          年龄
                        </Label>
                        <Input
                          id="age"
                          value={patientAge}
                          onChange={(e) => setPatientAge(e.target.value)}
                          placeholder="如：35岁"
                          className="mt-2 border-gray-200 focus:border-emerald-400 focus:ring-emerald-400"
                        />
                      </div>
                      <div>
                        <Label htmlFor="gender" className="text-gray-700 font-medium">
                          性别
                        </Label>
                        <Select value={patientGender} onValueChange={setPatientGender}>
                          <SelectTrigger className="mt-2 border-gray-200">
                            <SelectValue placeholder="选择性别" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="男">男</SelectItem>
                            <SelectItem value="女">女</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="medical-history" className="text-gray-700 font-medium">
                        既往病史
                      </Label>
                      <Textarea
                        id="medical-history"
                        value={medicalHistory}
                        onChange={(e) => setMedicalHistory(e.target.value)}
                        placeholder="请描述既往疾病史、过敏史、用药史等（可选）"
                        rows={3}
                        className="mt-2 border-gray-200 focus:border-emerald-400 focus:ring-emerald-400"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* 操作按钮 */}
                <div className="flex space-x-4">
                  <Button
                    onClick={diagnosisSymptoms}
                    disabled={isDiagnosing || !symptoms.trim()}
                    className="flex-1 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white shadow-lg"
                    size="lg"
                  >
                    {isDiagnosing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        AI诊疗分析中...
                      </>
                    ) : (
                      <>
                        <Brain className="h-4 w-4 mr-2" />
                        AI病症诊疗
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={resetDiagnosis}
                    variant="outline"
                    size="lg"
                    className="border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    重置
                  </Button>
                </div>
              </div>

              {/* 右侧：诊疗结果区 */}
              <div>
                <Card className="sticky top-4 shadow-xl border-0 bg-white/70 backdrop-blur-sm">
                  <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-t-lg">
                    <CardTitle className="flex items-center text-green-900">
                      <Heart className="h-5 w-5 mr-2" />
                      诊疗建议
                    </CardTitle>
                    <CardDescription className="text-green-700">基于中医理论的病症分析和方药建议</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6">
                    {diagnosisError ? (
                      <div className="text-center py-8">
                        <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-400" />
                        <p className="text-red-600 mb-4">{diagnosisError}</p>
                        <Button
                          onClick={diagnosisSymptoms}
                          variant="outline"
                          size="sm"
                          className="border-red-200 text-red-600 hover:bg-red-50"
                        >
                          重试
                        </Button>
                      </div>
                    ) : !diagnosisResult ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Stethoscope className="h-8 w-8 text-emerald-500" />
                        </div>
                        <p className="text-gray-600 mb-2">请详细描述症状</p>
                        <p className="text-gray-500 mb-4">AI将为您提供专业的中医诊疗建议</p>
                        <p className="text-xs text-gray-400">仅供参考，请及时就医</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* AI标识 */}
                        {diagnosisResult.aiPowered && (
                          <div className="flex items-center justify-center">
                            <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white">
                              <Zap className="h-3 w-3 mr-1" />
                              AI智能诊疗
                            </Badge>
                          </div>
                        )}

                        {/* 中医诊断 */}
                        <div>
                          <h4 className="font-semibold mb-3 flex items-center text-gray-800">
                            <Stethoscope className="h-4 w-4 mr-2 text-emerald-600" />
                            中医诊断
                          </h4>
                          <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl p-4 border border-emerald-100">
                            <p className="text-sm text-gray-700 leading-relaxed">{diagnosisResult.diagnosis}</p>
                          </div>
                        </div>

                        {/* 推荐方剂 */}
                        <div>
                          <h4 className="font-semibold mb-3 text-gray-800">推荐方剂</h4>
                          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                            <h5 className="font-medium text-blue-900 mb-2">{diagnosisResult.formula.name}</h5>
                            <div className="space-y-2 text-sm">
                              <div>
                                <span className="font-medium text-blue-800">组成：</span>
                                <span className="text-blue-700">{diagnosisResult.formula.composition.join("、")}</span>
                              </div>
                              <div>
                                <span className="font-medium text-blue-800">用量：</span>
                                <span className="text-blue-700">{diagnosisResult.formula.dosage.join("、")}</span>
                              </div>
                              <div>
                                <span className="font-medium text-blue-800">制法：</span>
                                <span className="text-blue-700">{diagnosisResult.formula.preparation}</span>
                              </div>
                              <div>
                                <span className="font-medium text-blue-800">用法：</span>
                                <span className="text-blue-700">{diagnosisResult.formula.usage}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 分析说明 */}
                        <div>
                          <h4 className="font-semibold mb-3 text-gray-800">分析说明</h4>
                          <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                            <p className="text-sm text-purple-700 leading-relaxed whitespace-pre-wrap">
                              {diagnosisResult.analysis}
                            </p>
                          </div>
                        </div>

                        {/* 注意事项 */}
                        {diagnosisResult.precautions.length > 0 && (
                          <div>
                            <h4 className="font-semibold mb-3 text-gray-800">注意事项</h4>
                            <div className="space-y-2">
                              {diagnosisResult.precautions.map((precaution, index) => (
                                <div key={index} className="bg-amber-50 rounded-lg p-3 border-l-4 border-amber-400">
                                  <p className="text-sm text-amber-800">{precaution}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 后续建议 */}
                        {diagnosisResult.followUp.length > 0 && (
                          <div>
                            <h4 className="font-semibold mb-3 text-gray-800">后续建议</h4>
                            <div className="space-y-2">
                              {diagnosisResult.followUp.map((follow, index) => (
                                <div key={index} className="bg-cyan-50 rounded-lg p-3 border-l-4 border-cyan-400">
                                  <p className="text-sm text-cyan-800">{follow}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 免责声明 */}
                        <div className="bg-red-50 rounded-xl p-4 border border-red-100">
                          <p className="text-xs text-red-700 text-center">
                            ⚠️ 本诊疗建议仅供参考，不能替代专业医师诊断。如症状严重或持续，请及时就医。
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* 药饮调理标签页 */}
          <TabsContent value="tea">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* 左侧：调理需求输入区 */}
              <div className="space-y-6">
                <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
                  <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-t-lg">
                    <CardTitle className="flex items-center text-amber-900">
                      <Coffee className="h-5 w-5 mr-2" />
                      调理需求
                    </CardTitle>
                    <CardDescription className="text-amber-700">描述您的身体状况和调理需求</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div>
                      <Label htmlFor="discomfort" className="text-gray-700 font-medium">
                        身体不适 *
                      </Label>
                      <div className="mt-2 space-y-2">
                        <div className="flex flex-wrap gap-2">
                          {discomfortOptions.map((option) => (
                            <Button
                              key={option}
                              variant={discomfort === option ? "default" : "outline"}
                              size="sm"
                              onClick={() => setDiscomfort(option)}
                              className="text-xs"
                            >
                              {option}
                            </Button>
                          ))}
                        </div>
                        <Textarea
                          value={discomfort}
                          onChange={(e) => setDiscomfort(e.target.value)}
                          placeholder="请选择上方选项或自行描述身体不适症状"
                          rows={3}
                          className="border-gray-200 focus:border-amber-400 focus:ring-amber-400"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="constitution" className="text-gray-700 font-medium">
                        体质类型
                      </Label>
                      <Select value={constitution} onValueChange={setConstitution}>
                        <SelectTrigger className="mt-2 border-gray-200">
                          <SelectValue placeholder="选择您的体质类型（可选）" />
                        </SelectTrigger>
                        <SelectContent>
                          {constitutionOptions.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="lifestyle" className="text-gray-700 font-medium">
                        生活习惯
                      </Label>
                      <Textarea
                        id="lifestyle"
                        value={lifestyle}
                        onChange={(e) => setLifestyle(e.target.value)}
                        placeholder="请描述您的作息、饮食、运动等生活习惯（可选）"
                        rows={3}
                        className="mt-2 border-gray-200 focus:border-amber-400 focus:ring-amber-400"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* 操作按钮 */}
                <div className="flex space-x-4">
                  <Button
                    onClick={recommendTea}
                    disabled={isRecommending || !discomfort.trim()}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-lg"
                    size="lg"
                  >
                    {isRecommending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        AI推荐中...
                      </>
                    ) : (
                      <>
                        <Coffee className="h-4 w-4 mr-2" />
                        AI药饮推荐
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={resetTeaRecommendation}
                    variant="outline"
                    size="lg"
                    className="border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    重置
                  </Button>
                </div>
              </div>

              {/* 右侧：药饮推荐结果区 */}
              <div>
                <Card className="sticky top-4 shadow-xl border-0 bg-white/70 backdrop-blur-sm">
                  <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-t-lg">
                    <CardTitle className="flex items-center text-orange-900">
                      <Coffee className="h-5 w-5 mr-2" />
                      药饮推荐
                    </CardTitle>
                    <CardDescription className="text-orange-700">个性化的中药茶饮调理方案</CardDescription>
                  </CardHeader>
                  <CardContent className="p-6">
                    {recommendationError ? (
                      <div className="text-center py-8">
                        <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-400" />
                        <p className="text-red-600 mb-4">{recommendationError}</p>
                        <Button
                          onClick={recommendTea}
                          variant="outline"
                          size="sm"
                          className="border-red-200 text-red-600 hover:bg-red-50"
                        >
                          重试
                        </Button>
                      </div>
                    ) : !teaRecommendation ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Coffee className="h-8 w-8 text-amber-500" />
                        </div>
                        <p className="text-gray-600 mb-2">请描述您的调理需求</p>
                        <p className="text-gray-500 mb-4">AI将为您推荐合适的药饮方案</p>
                        <p className="text-xs text-gray-400">温和调理，日常养生</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* AI标识 */}
                        {teaRecommendation.aiPowered && (
                          <div className="flex items-center justify-center">
                            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white">
                              <Zap className="h-3 w-3 mr-1" />
                              AI智能推荐
                            </Badge>
                          </div>
                        )}

                        {/* 药饮名称 */}
                        <div className="text-center">
                          <h3 className="text-xl font-bold text-amber-900 mb-2">{teaRecommendation.name}</h3>
                          <p className="text-sm text-amber-700">{teaRecommendation.effects}</p>
                        </div>

                        <Separator className="bg-gray-200" />

                        {/* 配方组成 */}
                        <div>
                          <h4 className="font-semibold mb-3 flex items-center text-gray-800">
                            <Coffee className="h-4 w-4 mr-2 text-amber-600" />
                            配方组成
                          </h4>
                          <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-4 border border-amber-100">
                            <div className="flex flex-wrap gap-2">
                              {teaRecommendation.ingredients.map((ingredient, index) => (
                                <Badge
                                  key={index}
                                  variant="outline"
                                  className="bg-white text-amber-800 border-amber-200"
                                >
                                  {ingredient}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* 制作方法 */}
                        <div>
                          <h4 className="font-semibold mb-3 text-gray-800">制作方法</h4>
                          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                            <p className="text-sm text-blue-700 leading-relaxed whitespace-pre-wrap">
                              {teaRecommendation.preparation}
                            </p>
                          </div>
                        </div>

                        {/* 服用方法 */}
                        <div>
                          <h4 className="font-semibold mb-3 text-gray-800">服用方法</h4>
                          <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                            <p className="text-sm text-green-700 leading-relaxed">{teaRecommendation.usage}</p>
                          </div>
                        </div>

                        {/* 适用人群 */}
                        {teaRecommendation.suitableFor.length > 0 && (
                          <div>
                            <h4 className="font-semibold mb-3 text-gray-800">适用人群</h4>
                            <div className="space-y-2">
                              {teaRecommendation.suitableFor.map((suitable, index) => (
                                <div key={index} className="bg-cyan-50 rounded-lg p-3 border-l-4 border-cyan-400">
                                  <p className="text-sm text-cyan-800">{suitable}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 禁忌人群 */}
                        {teaRecommendation.contraindications.length > 0 && (
                          <div>
                            <h4 className="font-semibold mb-3 text-gray-800">禁忌人群</h4>
                            <div className="space-y-2">
                              {teaRecommendation.contraindications.map((contraindication, index) => (
                                <div key={index} className="bg-red-50 rounded-lg p-3 border-l-4 border-red-400">
                                  <p className="text-sm text-red-800">{contraindication}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 调理周期 */}
                        <div>
                          <h4 className="font-semibold mb-3 text-gray-800">调理周期</h4>
                          <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                            <p className="text-sm text-purple-700">{teaRecommendation.duration}</p>
                          </div>
                        </div>

                        {/* 温馨提示 */}
                        <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-100">
                          <p className="text-xs text-yellow-700 text-center">
                            💡 药饮调理需要持之以恒，如有不适请停止使用并咨询专业中医师
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
