"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, XIcon as Yin, Users, Target, Zap, Heart, Brain, Leaf } from "lucide-react"
import Link from "next/link"

export default function TheoryPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3">
              <div className="relative">
                <BookOpen className="h-6 w-6 text-amber-700" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full"></div>
              </div>
              <div>
                <span className="font-bold text-gray-900">本草学堂</span>
                <span className="text-xs text-amber-700 ml-2">配伍理论</span>
              </div>
            </Link>
            <nav className="flex items-center space-x-6">
              <Link href="/formulas" className="text-gray-700 hover:text-purple-700 font-medium transition-colors">
                方剂库
              </Link>
              <Link href="/herbs" className="text-gray-700 hover:text-purple-700 font-medium transition-colors">
                本草纲目
              </Link>
              <Link href="/custom" className="text-gray-700 hover:text-purple-700 font-medium transition-colors">
                智能配伍
              </Link>
              <Button variant="outline" className="border-purple-600 text-purple-700 hover:bg-purple-50">
                登录学堂
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Yin className="h-12 w-12 text-purple-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">配伍理论</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            深入理解中药配伍的基本原理，掌握君臣佐使的配伍法则，学习中医药组方的精髓
          </p>
        </div>

        {/* Core Theory Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">君臣佐使 - 配伍核心理论</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg hover:-translate-y-1 bg-gradient-to-br from-red-500 to-pink-500 text-white">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Target className="h-8 w-8" />
                </div>
                <CardTitle className="text-xl">君药</CardTitle>
                <CardDescription className="text-red-100">针对主病或主症，起主要治疗作用的药物</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-red-100">
                  <li>• 药力最强，用量较大</li>
                  <li>• 直接针对病因或主症</li>
                  <li>• 决定方剂的主要功效</li>
                  <li>• 一方中不可缺少</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg hover:-translate-y-1 bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Users className="h-8 w-8" />
                </div>
                <CardTitle className="text-xl">臣药</CardTitle>
                <CardDescription className="text-blue-100">辅助君药加强治疗主病或主症的药物</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-blue-100">
                  <li>• 协助君药治疗主病</li>
                  <li>• 针对重要的兼病兼症</li>
                  <li>• 用量次于君药</li>
                  <li>• 增强方剂整体效果</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg hover:-translate-y-1 bg-gradient-to-br from-green-500 to-emerald-500 text-white">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Zap className="h-8 w-8" />
                </div>
                <CardTitle className="text-xl">佐药</CardTitle>
                <CardDescription className="text-green-100">佐助君臣药或制约君臣药毒性的药物</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-green-100">
                  <li>• 佐助：增强治疗效果</li>
                  <li>• 佐制：制约药物毒性</li>
                  <li>• 反佐：用于病重药轻</li>
                  <li>• 用量一般较小</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg hover:-translate-y-1 bg-gradient-to-br from-purple-500 to-violet-500 text-white">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Heart className="h-8 w-8" />
                </div>
                <CardTitle className="text-xl">使药</CardTitle>
                <CardDescription className="text-purple-100">引经药和调和诸药的药物</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-purple-100">
                  <li>• 引经：引药直达病所</li>
                  <li>• 调和：协调诸药作用</li>
                  <li>• 用量最小</li>
                  <li>• 甘草常作使药</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Compatibility Principles */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">配伍原则</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-green-600 font-bold">相</span>
                  </div>
                  相须配伍
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-3">性能功效相类似的药物配合使用，可以增强原有疗效。</p>
                <div className="bg-green-50 rounded-lg p-3">
                  <p className="text-green-800 text-sm font-medium">示例：石膏配知母清热泻火</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-blue-600 font-bold">相</span>
                  </div>
                  相使配伍
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-3">一种药物为主，另一种药物为辅，辅药能提高主药的疗效。</p>
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-blue-800 text-sm font-medium">示例：黄芪配茯苓益气健脾</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-purple-600 font-bold">相</span>
                  </div>
                  相畏配伍
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-3">一种药物的毒性或副作用能被另一种药物减轻或消除。</p>
                <div className="bg-purple-50 rounded-lg p-3">
                  <p className="text-purple-800 text-sm font-medium">示例：生半夏畏生姜</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-yellow-600 font-bold">相</span>
                  </div>
                  相杀配伍
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-3">一种药物能减轻或消除另一种药物的毒性或副作用。</p>
                <div className="bg-yellow-50 rounded-lg p-3">
                  <p className="text-yellow-800 text-sm font-medium">示例：绿豆杀巴豆毒</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-red-600 font-bold">相</span>
                  </div>
                  相恶配伍
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-3">一种药物能使另一种药物原有功效降低甚至丧失。</p>
                <div className="bg-red-50 rounded-lg p-3">
                  <p className="text-red-800 text-sm font-medium">示例：人参恶莱菔子</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-gray-600 font-bold">相</span>
                  </div>
                  相反配伍
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 mb-3">两种药物合用能产生毒性反应或副作用。</p>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-gray-800 text-sm font-medium">示例：十八反、十九畏</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Classical Examples */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">经典配伍示例</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-xl text-center">四君子汤配伍分析</CardTitle>
                <CardDescription className="text-center">补气健脾的经典配伍</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg">
                    <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      君
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">人参</p>
                      <p className="text-sm text-gray-600">大补元气，健脾养胃</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      臣
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">白术</p>
                      <p className="text-sm text-gray-600">健脾燥湿，加强益气助运</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      佐
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">茯苓</p>
                      <p className="text-sm text-gray-600">渗湿健脾，苓术相配促运化</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                    <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      使
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">甘草</p>
                      <p className="text-sm text-gray-600">益气和中，调和诸药</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-xl text-center">四物汤配伍分析</CardTitle>
                <CardDescription className="text-center">补血调血的经典配伍</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg">
                    <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      君
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">当归</p>
                      <p className="text-sm text-gray-600">补血活血，补中有动</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      臣
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">熟地黄</p>
                      <p className="text-sm text-gray-600">滋阴养血，补血之要药</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      佐
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">白芍</p>
                      <p className="text-sm text-gray-600">养血敛阴，柔肝止痛</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                    <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      使
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">川芎</p>
                      <p className="text-sm text-gray-600">活血行气，调畅气机</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Study Guide */}
        <Card className="shadow-xl border-0 bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
          <CardHeader className="text-center">
            <Brain className="h-12 w-12 mx-auto mb-4" />
            <CardTitle className="text-2xl">配伍学习要点</CardTitle>
            <CardDescription className="text-indigo-100">掌握配伍理论的关键要素</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3 text-indigo-100">理论基础</h4>
                <ul className="space-y-2 text-sm text-indigo-100">
                  <li>• 深入理解君臣佐使的含义和作用</li>
                  <li>• 掌握七情配伍的基本原则</li>
                  <li>• 了解配伍禁忌和注意事项</li>
                  <li>• 学习经典方剂的配伍特点</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-3 text-indigo-100">实践应用</h4>
                <ul className="space-y-2 text-sm text-indigo-100">
                  <li>• 分析方剂中各药物的配伍关系</li>
                  <li>• 理解药物用量与配伍地位的关系</li>
                  <li>• 掌握常用药对的配伍规律</li>
                  <li>• 学会运用配伍理论指导临床用药</li>
                </ul>
              </div>
            </div>
            <div className="mt-6 text-center">
              <Link href="/custom">
                <Button size="lg" variant="secondary" className="bg-white text-indigo-600 hover:bg-gray-100">
                  <Leaf className="h-5 w-5 mr-2" />
                  开始配伍实践
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
