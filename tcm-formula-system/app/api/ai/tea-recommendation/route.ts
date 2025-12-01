import { type NextRequest, NextResponse } from "next/server"

// DMX API 配置
const DMXAPI_BASE_URL = "https://www.dmxapi.cn/v1"
const DMXAPI_KEY = "sk-Jo7vPZCqX3CZfpiPA71oS0ORqXWLsFnZuHNBLGCYsn2qPWBg"

interface TeaRequest {
  discomfort: string
  constitution?: string
  lifestyle?: string
}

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

// 调用 DMX API 进行药饮推荐
async function recommendTeaWithAI(request: TeaRequest): Promise<TeaRecommendation> {
  try {
    const additionalInfo = [
      request.constitution && `体质类型：${request.constitution}`,
      request.lifestyle && `生活习惯：${request.lifestyle}`,
    ]
      .filter(Boolean)
      .join("，")

    const prompt = `
请作为一位资深中医师，为以下情况推荐合适的中药茶饮：

身体不适：${request.discomfort}
${additionalInfo ? `其他信息：${additionalInfo}` : ""}

请基于中医理论，推荐一款温和的中药茶饮，要求：
1. 药材安全，适合日常饮用
2. 制作方法简单易行
3. 口感相对较好
4. 针对性强，效果明显

请以JSON格式返回推荐结果：
{
  "name": "茶饮名称",
  "ingredients": ["药材1", "药材2", "药材3"],
  "preparation": "详细的制作方法",
  "usage": "具体的服用方法和时间",
  "effects": "主要功效和作用",
  "suitableFor": ["适用人群1", "适用人群2"],
  "contraindications": ["禁忌人群1", "禁忌人群2"],
  "duration": "建议的调理周期"
}

注意：
1. 请确保返回有效的JSON格式
2. 药材要安全温和，避免有毒或烈性药材
3. 制作方法要简单实用
4. 必须说明适用和禁忌人群
5. 强调仅供日常调理，不能替代治疗
`

    console.log("调用 DMX API 进行药饮推荐...")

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
              "你是一位资深的中医师，精通中药茶饮调理。请推荐安全、温和、有效的中药茶饮方案，适合日常养生调理。回答必须严格按照要求的JSON格式返回结果。",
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

    console.log("AI 药饮推荐响应成功，长度:", aiResponse.length)

    // 解析 AI 响应
    const recommendation = parseAITeaResponse(aiResponse)
    return {
      ...recommendation,
      aiPowered: true,
    }
  } catch (error) {
    console.error("AI 药饮推荐失败:", error)
    throw error
  }
}

// 解析 AI 药饮推荐响应
function parseAITeaResponse(response: string): Omit<TeaRecommendation, "aiPowered"> {
  try {
    // 尝试提取 JSON 部分
    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])

      return {
        name: parsed.name || "养生茶饮",
        ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : ["甘草", "大枣"],
        preparation: parsed.preparation || "热水冲泡，闷5-10分钟即可",
        usage: parsed.usage || "每日1-2次，温热饮用",
        effects: parsed.effects || "温和调理，日常养生",
        suitableFor: Array.isArray(parsed.suitableFor) ? parsed.suitableFor : ["一般人群"],
        contraindications: Array.isArray(parsed.contraindications) ? parsed.contraindications : ["孕妇慎用"],
        duration: parsed.duration || "建议连续饮用1-2周，观察效果",
      }
    }
  } catch (error) {
    console.error("解析药饮推荐 JSON 失败:", error)
  }

  // 如果 JSON 解析失败，从文本中提取信息
  console.log("使用文本解析模式进行药饮推荐")
  return extractTeaFromText(response)
}

// 从文本中提取药饮信息
function extractTeaFromText(text: string): Omit<TeaRecommendation, "aiPowered"> {
  // 提取茶饮名称
  const nameMatch = text.match(/(?:茶饮|名称)[：:]?\s*([^，。\n]+)/i)
  const name = nameMatch ? nameMatch[1].trim() : "养生调理茶"

  // 提取药材组成
  const ingredients: string[] = []
  const ingredientsMatch = text.match(/(?:组成|药材|配方)[：:]?\s*([^。\n]+)/i)
  if (ingredientsMatch) {
    const herbs = ingredientsMatch[1]
      .split(/[，、]/)
      .map((h) => h.trim())
      .filter((h) => h.length > 0)
    ingredients.push(...herbs.slice(0, 6)) // 限制数量
  }

  // 如果没有找到药材，使用默认组合
  if (ingredients.length === 0) {
    ingredients.push("甘草", "大枣", "陈皮")
  }

  // 提取制作方法
  const preparationMatch = text.match(/(?:制作|泡制|方法)[：:]?\s*([^。]{10,100})/i)
  const preparation = preparationMatch
    ? preparationMatch[1].trim()
    : "将所有药材放入茶杯，用沸水冲泡，闷5-10分钟即可饮用"

  // 提取服用方法
  const usageMatch = text.match(/(?:服用|饮用|用法)[：:]?\s*([^。]{10,80})/i)
  const usage = usageMatch ? usageMatch[1].trim() : "每日1-2次，温热饮用，可根据个人口味加入适量蜂蜜"

  // 提取功效
  const effectsMatch = text.match(/(?:功效|作用|效果)[：:]?\s*([^。]{10,100})/i)
  const effects = effectsMatch ? effectsMatch[1].trim() : "温和调理，有助于改善身体不适，日常养生"

  // 提取适用人群
  const suitableFor: string[] = []
  const suitableMatches = text.match(/(?:适用|适合)[：:]?\s*([^。\n]+)/gi)
  if (suitableMatches) {
    suitableMatches.forEach((match) => {
      const suitable = match.replace(/(?:适用|适合)[：:]?\s*/i, "").trim()
      if (suitable && suitable.length > 3) {
        suitableFor.push(suitable)
      }
    })
  }

  // 默认适用人群
  if (suitableFor.length === 0) {
    suitableFor.push("一般成年人群", "体质偏弱者", "需要日常调理者")
  }

  // 提取禁忌人群
  const contraindications: string[] = []
  const contraindicationMatches = text.match(/(?:禁忌|慎用|不适)[：:]?\s*([^。\n]+)/gi)
  if (contraindicationMatches) {
    contraindicationMatches.forEach((match) => {
      const contraindication = match.replace(/(?:禁忌|慎用|不适)[：:]?\s*/i, "").trim()
      if (contraindication && contraindication.length > 3) {
        contraindications.push(contraindication)
      }
    })
  }

  // 默认禁忌人群
  if (contraindications.length === 0) {
    contraindications.push("孕妇及哺乳期妇女慎用", "儿童需在成人指导下使用", "过敏体质者慎用")
  }

  // 提取调理周期
  const durationMatch = text.match(/(?:周期|时间|持续)[：:]?\s*([^。\n]{5,50})/i)
  const duration = durationMatch
    ? durationMatch[1].trim()
    : "建议连续饮用1-2周，根据身体反应调整，长期饮用需咨询专业人士"

  return {
    name,
    ingredients,
    preparation,
    usage,
    effects,
    suitableFor: suitableFor.slice(0, 4),
    contraindications: contraindications.slice(0, 4),
    duration,
  }
}

// 基础药饮推荐逻辑（作为备用方案）
function getBasicTeaRecommendation(request: TeaRequest): TeaRecommendation {
  const discomfort = request.discomfort.toLowerCase()

  // 根据不适症状推荐基础茶饮
  let name = "养生调理茶"
  let ingredients = ["甘草", "大枣", "陈皮"]
  let effects = "温和调理，日常养生"
  const preparation = "将药材洗净，放入茶杯，用沸水冲泡，闷5-10分钟即可"
  const usage = "每日1-2次，温热饮用，可加蜂蜜调味"

  // 根据关键词进行基础推荐
  if (discomfort.includes("失眠") || discomfort.includes("多梦")) {
    name = "安神茶"
    ingredients = ["酸枣仁", "龙眼肉", "甘草", "大枣"]
    effects = "养心安神，改善睡眠质量"
  } else if (discomfort.includes("疲劳") || discomfort.includes("乏力")) {
    name = "益气茶"
    ingredients = ["黄芪", "党参", "大枣", "甘草"]
    effects = "补气养血，缓解疲劳"
  } else if (discomfort.includes("消化") || discomfort.includes("胃")) {
    name = "健胃茶"
    ingredients = ["陈皮", "山楂", "甘草", "茯苓"]
    effects = "健脾和胃，促进消化"
  } else if (discomfort.includes("咳嗽") || discomfort.includes("痰")) {
    name = "润肺茶"
    ingredients = ["川贝", "雪梨干", "甘草", "桔梗"]
    effects = "润肺止咳，化痰平喘"
  } else if (discomfort.includes("便秘")) {
    name = "润肠茶"
    ingredients = ["决明子", "蜂蜜", "陈皮", "甘草"]
    effects = "润肠通便，调理肠胃"
  } else if (discomfort.includes("头痛") || discomfort.includes("头晕")) {
    name = "清头茶"
    ingredients = ["菊花", "薄荷", "甘草", "枸杞"]
    effects = "清热明目，缓解头痛"
  }

  return {
    name,
    ingredients,
    preparation,
    usage,
    effects,
    suitableFor: ["一般成年人群", "需要日常调理者", "体质偏弱者", "工作压力大的人群"],
    contraindications: [
      "孕妇及哺乳期妇女慎用",
      "儿童需在成人指导下使用",
      "过敏体质者慎用",
      "正在服用其他药物者请咨询医师",
    ],
    duration: "建议连续饮用1-2周，观察身体反应，如有改善可适当延长，但不宜长期大量饮用",
    aiPowered: false,
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("收到药饮推荐请求")

    const body = await request.json()
    const { discomfort, constitution, lifestyle } = body

    console.log("药饮推荐请求数据:", {
      discomfort: discomfort?.substring(0, 50),
      constitution,
      hasLifestyle: !!lifestyle,
    })

    // 验证输入数据
    if (!discomfort || typeof discomfort !== "string" || discomfort.trim().length === 0) {
      console.log("输入验证失败: 缺少不适症状描述")
      return NextResponse.json({ error: "请描述身体不适症状" }, { status: 400 })
    }

    if (discomfort.trim().length < 2) {
      console.log("输入验证失败: 症状描述过于简单")
      return NextResponse.json({ error: "请提供更详细的症状描述" }, { status: 400 })
    }

    const teaRequest: TeaRequest = {
      discomfort: discomfort.trim(),
      constitution: constitution?.trim(),
      lifestyle: lifestyle?.trim(),
    }

    // 首先尝试使用 AI 推荐
    try {
      console.log("开始 AI 智能药饮推荐...")
      const aiRecommendation = await recommendTeaWithAI(teaRequest)
      console.log("AI 药饮推荐成功:", { name: aiRecommendation.name })
      return NextResponse.json(aiRecommendation)
    } catch (aiError) {
      console.error("AI 药饮推荐失败，使用基础推荐:", aiError)

      // AI 失败时使用基础推荐
      const basicRecommendation = getBasicTeaRecommendation(teaRequest)
      console.log("基础药饮推荐完成:", { name: basicRecommendation.name })

      return NextResponse.json({
        ...basicRecommendation,
        contraindications: ["AI 推荐服务暂时不可用，以下为基础推荐结果", ...basicRecommendation.contraindications],
      })
    }
  } catch (error) {
    console.error("药饮推荐失败:", error)

    const errorMessage = error instanceof Error ? error.message : "未知错误"

    return NextResponse.json(
      {
        error: "药饮推荐服务暂时不可用",
        details: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}
