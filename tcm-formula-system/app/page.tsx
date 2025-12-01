import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { BookOpen, Leaf, Sparkles, Award } from "lucide-react"
import Header from "@/components/header"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      <Header />

      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-100/50 to-orange-100/50"></div>
        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-4xl mx-auto">
            <div className="mb-8">
              <div className="inline-flex items-center px-4 py-2 bg-amber-100 rounded-full text-amber-800 text-sm font-medium mb-6">
                <Sparkles className="h-4 w-4 mr-2" />
                传承千年中医智慧
              </div>
              <h2 className="text-6xl font-bold text-gray-900 mb-6 leading-tight">
                探索
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-red-600">
                  中药配伍
                </span>
                <br />
                学习平台
              </h2>
              <p className="text-xl text-gray-600 mb-10 leading-relaxed max-w-2xl mx-auto">
                融合传统中医理论与现代AI技术，为您提供专业的中药方剂学习平台。
                深入理解君臣佐使，精通配伍原理，传承中医文化精髓。
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
              <Link href="/formulas">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white px-8 py-4 text-lg"
                >
                  <BookOpen className="h-5 w-5 mr-2" />
                  探索经典方剂
                </Button>
              </Link>
              <Link href="/herbs">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-amber-600 text-amber-700 hover:bg-amber-50 px-8 py-4 text-lg"
                >
                  <Leaf className="h-5 w-5 mr-2" />
                  研习本草药性
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-amber-700 mb-1">500+</div>
                <div className="text-sm text-gray-600">经典方剂</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600 mb-1">1000+</div>
                <div className="text-sm text-gray-600">本草药材</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600 mb-1">50+</div>
                <div className="text-sm text-gray-600">药性分类</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600 mb-1">10000+</div>
                <div className="text-sm text-gray-600">学习记录</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access */}
      <section className="py-20 bg-gradient-to-br from-amber-50 to-orange-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">快速入门</h3>
            <p className="text-lg text-gray-600">选择您感兴趣的学习方向，开始中医药学习之旅</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Link href="/formulas" className="group">
              <Card className="h-full hover:shadow-xl transition-all duration-300 border-0 shadow-lg group-hover:-translate-y-2 bg-gradient-to-br from-amber-500 to-orange-500 text-white">
                <CardContent className="p-8 text-center">
                  <BookOpen className="h-16 w-16 mx-auto mb-6 group-hover:scale-110 transition-transform" />
                  <h4 className="text-2xl font-bold mb-4">经典方剂</h4>
                  <p className="text-amber-100 mb-6">
                    学习传统经典方剂，理解君臣佐使配伍原理，掌握方剂的组成、功效与临床应用
                  </p>
                  <div className="flex items-center justify-center text-amber-100">
                    <span className="mr-2">立即学习</span>
                    <Award className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/herbs" className="group">
              <Card className="h-full hover:shadow-xl transition-all duration-300 border-0 shadow-lg group-hover:-translate-y-2 bg-gradient-to-br from-green-500 to-emerald-500 text-white">
                <CardContent className="p-8 text-center">
                  <Leaf className="h-16 w-16 mx-auto mb-6 group-hover:scale-110 transition-transform" />
                  <h4 className="text-2xl font-bold mb-4">本草药性</h4>
                  <p className="text-green-100 mb-6">深入了解中药材的性味归经、功效主治，掌握单味药的特点与临床应用</p>
                  <div className="flex items-center justify-center text-green-100">
                    <span className="mr-2">开始探索</span>
                    <Award className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-6">
                <BookOpen className="h-6 w-6 text-amber-400" />
                <span className="font-bold text-xl">中药配伍学习平台</span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                传承中医智慧，培养中医人才。专业的中医药学习平台，让传统医学在现代科技中焕发新的生机。
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-amber-400">学习资源</h4>
              <ul className="space-y-3 text-gray-400">
                <li>
                  <Link href="/formulas" className="hover:text-white transition-colors">
                    经典方剂
                  </Link>
                </li>
                <li>
                  <Link href="/herbs" className="hover:text-white transition-colors">
                    本草纲目
                  </Link>
                </li>
                <li>
                  <Link href="/theory" className="hover:text-white transition-colors">
                    配伍理论
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-amber-400">智能功能</h4>
              <ul className="space-y-3 text-gray-400">
                <li>智能检索</li>
                <li>AI配伍评价</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-amber-400">联系我们</h4>
              <ul className="space-y-3 text-gray-400">
                <li>邮箱：zhuojiuchengxin.com</li>
                <li>电话：400-123-4567</li>
                <li>地址：太原市中北大学</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2025 中药配伍学习平台 All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
