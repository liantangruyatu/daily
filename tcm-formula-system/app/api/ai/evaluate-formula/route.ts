import { type NextRequest, NextResponse } from "next/server"

// DMX API 配置 - 修正为正确的 .cn 域名
const DMXAPI_BASE_URL = "https://www.dmxapi.cn/v1"
const DMXAPI_KEY = "sk-Jo7vPZCqX3CZfpiPA71oS0ORqXWLsFnZuHNBLGCYsn2qPWBg"

interface HerbComposition {
  id: string
  herbId: number
  herbName: string
  role: string
  dosage: string
}

interface FormulaData {
  name: string
  description: string
  compositions: HerbComposition[]
}

interface FormulaEvaluation {
  score: number
  analysis: string
  suggestions: string[]
  warnings: string[]
  efficacy?: string
  indications?: string
  aiPowered: boolean
}

// 调用 DMX API 进行方剂评价
async function evaluateFormulaWithAI(formula: FormulaData): Promise<FormulaEvaluation> {
  try {
    const compositionText = formula.compositions
      .map((comp) => `${comp.herbName}(${comp.role}): ${comp.dosage}`)
      .join("、")

    const prompt = `
请对以下中药方剂进行专业评估：

方剂名称：${formula.name}
方剂描述：${formula.description}
药物组成：${compositionText}

请从以下几个方面进行评估：
1. 配伍合理性评分（1-10分）
2. 君臣佐使配伍分析
3. 药性协调性分析
4. 可能的功效和适应症
5. 配伍禁忌和注意事项
6. 优化建议

请以JSON格式返回评估结果：
{
  "score": 评分数字,
  "analysis": "详细的配伍分析",
  "efficacy": "主要功效",
  "indications": "适应症",
  "warnings": ["注意事项1", "注意事项2", "注意事项3"],
  "suggestions": ["建议1", "建议2", "建议3"]
}

注意：请确保返回的是有效的JSON格式，评分必须是1-10之间的数字。
`

    console.log("调用 DMX API 进行方剂评价...")
    console.log("API URL:", DMXAPI_BASE_URL)
    console.log("使用令牌:", DMXAPI_KEY.substring(0, 10) + "...")

    const response = await fetch(`${DMXAPI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${DMXAPI_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "你是一位资深的中医药专家，精通中药方剂配伍理论。请基于传统中医理论对方剂进行专业评估，回答要专业、准确、实用。请严格按照要求的JSON格式返回结果。",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 1500,
        temperature: 0.3,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("DMX API 请求失败:", response.status, errorText)
      throw new Error(`DMX API请求失败: ${response.status} - ${errorText}`)
    }

    const data = await response.json()
    const aiResponse = data.choices[0]?.message?.content

    if (!aiResponse) {
      throw new Error("AI 响应为空")
    }

    console.log("AI 响应成功，长度:", aiResponse.length)
    console.log("AI 响应内容:", aiResponse.substring(0, 200) + "...")

    // 解析 AI 响应
    const evaluation = parseAIResponse(aiResponse)
    return {
      ...evaluation,
      aiPowered: true,
    }
  } catch (error) {
    console.error("AI 评价失败:", error)
    throw error
  }
}

// 解析 AI 响应
function parseAIResponse(response: string): Omit<FormulaEvaluation, "aiPowered"> {
  try {
    // 尝试提取 JSON 部分
    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])

      // 验证和清理数据
      const score = Math.min(10, Math.max(1, Number(parsed.score) || 5))
      const analysis = parsed.analysis || "配伍分析暂无"
      const efficacy = parsed.efficacy || "待进一步评估"
      const indications = parsed.indications || "请咨询专业中医师"
      const warnings = Array.isArray(parsed.warnings) ? parsed.warnings.slice(0, 5) : []
      const suggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 5) : []

      console.log("JSON 解析成功:", { score, analysis: analysis.substring(0, 50) + "..." })

      return {
        score,
        analysis,
        efficacy,
        indications,
        warnings,
        suggestions,
      }
    }
  } catch (error) {
    console.error("解析 JSON 失败:", error)
  }

  // 如果 JSON 解析失败，尝试从文本中提取信息
  console.log("使用文本解析模式")
  return extractFromText(response)
}

// 从文本中提取评估信息
function extractFromText(text: string): Omit<FormulaEvaluation, "aiPowered"> {
  // 提取评分
  const scoreMatch = text.match(/评?分[：:]?\s*(\d+(?:\.\d+)?)/i)
  const score = scoreMatch ? Math.min(10, Math.max(1, Number.parseFloat(scoreMatch[1]))) : 6

  // 提取分析内容
  const analysisMatch = text.match(/分析[：:]?\s*([^。]+)/i)
  const analysis = analysisMatch ? analysisMatch[1].trim() : text.substring(0, 200)

  // 提取建议
  const suggestions: string[] = []
  const suggestionMatches = text.match(/建议[：:]?\s*(.+?)(?=\n|。|$)/gi)
  if (suggestionMatches) {
    suggestionMatches.forEach((match) => {
      const suggestion = match.replace(/建议[：:]?\s*/i, "").trim()
      if (suggestion && suggestion.length > 5) {
        suggestions.push(suggestion)
      }
    })
  }

  // 提取警告
  const warnings: string[] = []
  const warningMatches = text.match(/(?:注意|禁忌|警告)[：:]?\s*(.+?)(?=\n|。|$)/gi)
  if (warningMatches) {
    warningMatches.forEach((match) => {
      const warning = match.replace(/(?:注意|禁忌|警告)[：:]?\s*/i, "").trim()
      if (warning && warning.length > 5) {
        warnings.push(warning)
      }
    })
  }

  // 提取功效
  const efficacyMatch = text.match(/功效[：:]?\s*([^。\n]+)/i)
  const efficacy = efficacyMatch ? efficacyMatch[1].trim() : "待进一步评估"

  // 提取适应症
  const indicationsMatch = text.match(/适应症[：:]?\s*([^。\n]+)/i)
  const indications = indicationsMatch ? indicationsMatch[1].trim() : "请咨询专业中医师"

  return {
    score,
    analysis: analysis || "AI 分析结果解析中遇到问题，建议重新评价",
    efficacy,
    indications,
    suggestions: suggestions.length > 0 ? suggestions : ["建议咨询专业中医师进行详细评估"],
    warnings: warnings.length > 0 ? warnings : ["请在专业指导下使用", "注意观察用药反应"],
  }
}

// 基础配伍评价逻辑（作为备用方案）
function getBasicEvaluation(formula: FormulaData): FormulaEvaluation {
  const compositions = formula.compositions
  let score = 5

  const roles = compositions.map((c) => c.role).filter(Boolean)
  const uniqueRoles = new Set(roles)

  // 基础评分
  if (roles.includes("君药")) score += 1
  if (uniqueRoles.size >= 2) score += 1
  if (uniqueRoles.size >= 3) score += 0.5
  if (compositions.length >= 3 && compositions.length <= 12) score += 1

  const analysis = `
基础配伍分析：
- 方剂共有${compositions.length}味药物
- 包含${uniqueRoles.size}种不同药性角色
- ${roles.includes("君药") ? "配置了君药，" : ""}符合基本配伍原则
- 建议进一步完善配伍理论依据
`

  return {
    score: Math.min(10, score),
    analysis: analysis.trim(),
    suggestions: ["建议明确各药物的具体作用机制", "建议完善君臣佐使的配伍关系", "建议参考经典方剂的配伍经验"],
    warnings: ["请在专业中医师指导下使用", "注意观察用药后的身体反应", "孕妇、儿童等特殊人群慎用"],
    efficacy: "待专业评估",
    indications: "请咨询专业中医师",
    aiPowered: false,
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("收到方剂评价请求")

    const body = await request.json()
    const { name, description, compositions } = body

    console.log("请求数据:", {
      name,
      description,
      compositions: compositions?.length,
      herbNames: compositions?.map((c: any) => c.herbName),
    })

    // 验证输入数据
    if (!compositions || !Array.isArray(compositions) || compositions.length === 0) {
      console.log("输入验证失败: 缺少中药组成信息")
      return NextResponse.json({ error: "请提供中药组成信息" }, { status: 400 })
    }

    // 验证每个组成的必要字段
    for (const comp of compositions) {
      if (!comp.herbName || !comp.role || !comp.dosage) {
        console.log("输入验证失败: 组成信息不完整", comp)
        return NextResponse.json({ error: "请完善所有药物的信息（药材、药性、用量）" }, { status: 400 })
      }
    }

    const formulaData: FormulaData = {
      name: name || "自定义方剂",
      description: description || "",
      compositions,
    }

    // 首先尝试使用 AI 评价
    try {
      console.log("开始 AI 智能评价...")
      const aiEvaluation = await evaluateFormulaWithAI(formulaData)
      console.log("AI 评价成功:", { score: aiEvaluation.score, aiPowered: aiEvaluation.aiPowered })
      return NextResponse.json(aiEvaluation)
    } catch (aiError) {
      console.error("AI 评价失败，使用基础评价:", aiError)

      // AI 失败时使用基础评价
      const basicEvaluation = getBasicEvaluation(formulaData)
      console.log("基础评价完成:", { score: basicEvaluation.score, aiPowered: basicEvaluation.aiPowered })

      return NextResponse.json({
        ...basicEvaluation,
        warnings: ["AI 评价服务暂时不可用，以下为基础评价结果", ...basicEvaluation.warnings],
      })
    }
  } catch (error) {
    console.error("配伍评价失败:", error)

    const errorMessage = error instanceof Error ? error.message : "未知错误"

    return NextResponse.json(
      {
        error: "配伍评价服务暂时不可用",
        details: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}
