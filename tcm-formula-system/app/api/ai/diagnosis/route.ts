import { type NextRequest, NextResponse } from "next/server"

// DMX API 配置
const DMXAPI_BASE_URL = "https://www.dmxapi.cn/v1"
const DMXAPI_KEY = "sk-Jo7vPZCqX3CZfpiPA71oS0ORqXWLsFnZuHNBLGCYsn2qPWBg"

interface DiagnosisRequest {
  symptoms: string
  age?: string
  gender?: string
  medicalHistory?: string
}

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

// 调用 DMX API 进行病症诊疗
async function diagnosisWithAI(request: DiagnosisRequest): Promise<DiagnosisResult> {
  try {
    const patientInfo = [
      request.age && `年龄：${request.age}`,
      request.gender && `性别：${request.gender}`,
      request.medicalHistory && `既往病史：${request.medicalHistory}`,
    ]
      .filter(Boolean)
      .join("，")

    const prompt = `
请作为一位资深中医师，对以下患者进行中医诊疗分析：

患者信息：${patientInfo || "未提供详细信息"}
主要症状：${request.symptoms}

请按照中医理论进行分析，并提供：
1. 中医诊断（包括病因病机分析）
2. 推荐的中药方剂（包括具体组成、用量、制法、用法）
3. 详细的治疗分析说明
4. 用药注意事项和禁忌
5. 后续调理建议

请以JSON格式返回结果：
{
  "diagnosis": "中医诊断和病机分析",
  "formula": {
    "name": "方剂名称",
    "composition": ["药材1", "药材2", "药材3"],
    "dosage": ["药材1 10g", "药材2 15g", "药材3 6g"],
    "preparation": "制作方法",
    "usage": "服用方法"
  },
  "analysis": "详细的治疗分析说明",
  "precautions": ["注意事项1", "注意事项2", "注意事项3"],
  "followUp": ["后续建议1", "后续建议2", "后续建议3"]
}

注意：
1. 请确保返回有效的JSON格式
2. 方剂组成要符合中医配伍原则
3. 用量要合理安全
4. 必须强调仅供参考，建议就医
`

    console.log("调用 DMX API 进行病症诊疗...")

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
              "你是一位资深的中医师，精通中医诊疗和方剂配伍。请基于传统中医理论进行诊疗分析，提供专业、安全、实用的建议。回答必须严格按照要求的JSON格式返回结果。",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 2000,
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

    console.log("AI 诊疗响应成功，长度:", aiResponse.length)

    // 解析 AI 响应
    const diagnosis = parseAIDiagnosisResponse(aiResponse)
    return {
      ...diagnosis,
      aiPowered: true,
    }
  } catch (error) {
    console.error("AI 诊疗失败:", error)
    throw error
  }
}

// 解析 AI 诊疗响应
function parseAIDiagnosisResponse(response: string): Omit<DiagnosisResult, "aiPowered"> {
  try {
    // 尝试提取 JSON 部分
    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])

      return {
        diagnosis: parsed.diagnosis || "中医诊断分析中",
        formula: {
          name: parsed.formula?.name || "待定方剂",
          composition: Array.isArray(parsed.formula?.composition) ? parsed.formula.composition : [],
          dosage: Array.isArray(parsed.formula?.dosage) ? parsed.formula.dosage : [],
          preparation: parsed.formula?.preparation || "水煎服",
          usage: parsed.formula?.usage || "每日2次，温服",
        },
        analysis: parsed.analysis || "详细分析待补充",
        precautions: Array.isArray(parsed.precautions) ? parsed.precautions : ["请在专业中医师指导下使用"],
        followUp: Array.isArray(parsed.followUp) ? parsed.followUp : ["定期复诊，观察疗效"],
      }
    }
  } catch (error) {
    console.error("解析诊疗 JSON 失败:", error)
  }

  // 如果 JSON 解析失败，从文本中提取信息
  console.log("使用文本解析模式进行诊疗分析")
  return extractDiagnosisFromText(response)
}

// 从文本中提取诊疗信息
function extractDiagnosisFromText(text: string): Omit<DiagnosisResult, "aiPowered"> {
  // 提取诊断
  const diagnosisMatch = text.match(/(?:诊断|病机)[：:]?\s*([^。\n]+)/i)
  const diagnosis = diagnosisMatch ? diagnosisMatch[1].trim() : "需要进一步辨证分析"

  // 提取方剂名称
  const formulaNameMatch = text.match(/(?:方剂|处方)[：:]?\s*([^，。\n]+)/i)
  const formulaName = formulaNameMatch ? formulaNameMatch[1].trim() : "辨证施治方"

  // 提取药物组成
  const composition: string[] = []
  const compositionMatches = text.match(/(?:组成|药物)[：:]?\s*([^。\n]+)/i)
  if (compositionMatches) {
    const herbs = compositionMatches[1]
      .split(/[，、]/)
      .map((h) => h.trim())
      .filter((h) => h.length > 0)
    composition.push(...herbs.slice(0, 8)) // 限制数量
  }

  // 提取用量
  const dosage: string[] = []
  const dosageMatches = text.match(/(?:用量|剂量)[：:]?\s*([^。\n]+)/i)
  if (dosageMatches) {
    const doses = dosageMatches[1]
      .split(/[，、]/)
      .map((d) => d.trim())
      .filter((d) => d.length > 0)
    dosage.push(...doses.slice(0, 8))
  }

  // 如果没有找到具体用量，为组成药物生成默认用量
  if (dosage.length === 0 && composition.length > 0) {
    composition.forEach((herb) => {
      dosage.push(`${herb} 10g`)
    })
  }

  // 提取分析
  const analysisMatch = text.match(/(?:分析|说明)[：:]?\s*([^。]{20,200})/i)
  const analysis = analysisMatch ? analysisMatch[1].trim() : text.substring(0, 300)

  // 提取注意事项
  const precautions: string[] = []
  const precautionMatches = text.match(/(?:注意|禁忌|慎用)[：:]?\s*([^。\n]+)/gi)
  if (precautionMatches) {
    precautionMatches.forEach((match) => {
      const precaution = match.replace(/(?:注意|禁忌|慎用)[：:]?\s*/i, "").trim()
      if (precaution && precaution.length > 5) {
        precautions.push(precaution)
      }
    })
  }

  // 默认注意事项
  if (precautions.length === 0) {
    precautions.push("本建议仅供参考，请及时就医", "孕妇、儿童等特殊人群慎用", "如有不适请立即停药")
  }

  // 提取后续建议
  const followUp: string[] = []
  const followUpMatches = text.match(/(?:建议|调理|复诊)[：:]?\s*([^。\n]+)/gi)
  if (followUpMatches) {
    followUpMatches.forEach((match) => {
      const follow = match.replace(/(?:建议|调理|复诊)[：:]?\s*/i, "").trim()
      if (follow && follow.length > 5) {
        followUp.push(follow)
      }
    })
  }

  // 默认后续建议
  if (followUp.length === 0) {
    followUp.push("定期复诊，观察疗效", "注意饮食调理", "保持良好作息")
  }

  return {
    diagnosis,
    formula: {
      name: formulaName,
      composition,
      dosage,
      preparation: "水煎服，每剂煎煮2次，合并药液",
      usage: "每日1剂，分2次温服，饭后30分钟服用",
    },
    analysis,
    precautions: precautions.slice(0, 5),
    followUp: followUp.slice(0, 5),
  }
}

// 基础诊疗逻辑（作为备用方案）
function getBasicDiagnosis(request: DiagnosisRequest): DiagnosisResult {
  const symptoms = request.symptoms.toLowerCase()

  // 简单的症状匹配逻辑
  let diagnosis = "需要进一步辨证分析"
  let formulaName = "辨证施治方"
  let composition = ["甘草", "大枣", "生姜"]
  let analysis = "基于所述症状进行初步分析，建议详细辨证。"

  // 根据关键词进行基础判断
  if (symptoms.includes("头痛") || symptoms.includes("头晕")) {
    diagnosis = "头痛证，可能为风邪上扰或气血不足"
    formulaName = "川芎茶调散加减"
    composition = ["川芎", "白芷", "羌活", "甘草", "细辛", "防风"]
    analysis = "头痛多因风邪外袭或内伤所致，川芎茶调散具有疏风止痛之效。"
  } else if (symptoms.includes("咳嗽") || symptoms.includes("痰")) {
    diagnosis = "咳嗽证，可能为风寒束肺或痰湿阻肺"
    formulaName = "止嗽散加减"
    composition = ["桔梗", "荆芥", "紫菀", "百部", "白前", "甘草", "陈皮"]
    analysis = "咳嗽多因外邪犯肺或痰湿内生，止嗽散能宣肺止咳，化痰平喘。"
  } else if (symptoms.includes("失眠") || symptoms.includes("多梦")) {
    diagnosis = "不寐证，可能为心肾不交或心脾两虚"
    formulaName = "甘麦大枣汤加减"
    composition = ["甘草", "小麦", "大枣", "龙骨", "牡蛎", "酸枣仁"]
    analysis = "不寐多因心神不安，甘麦大枣汤能养心安神，配伍重镇安神之品。"
  }

  const dosage = composition.map((herb) => `${herb} 10g`)

  return {
    diagnosis,
    formula: {
      name: formulaName,
      composition,
      dosage,
      preparation: "水煎服，每剂煎煮2次，合并药液",
      usage: "每日1剂，分2次温服，饭后30分钟服用",
    },
    analysis,
    precautions: [
      "本建议仅供参考，不能替代专业医师诊断",
      "如症状严重或持续，请及时就医",
      "孕妇、儿童等特殊人群慎用",
      "服药期间注意观察身体反应",
    ],
    followUp: [
      "建议1-2周后复诊评估疗效",
      "注意饮食清淡，避免辛辣刺激",
      "保持良好作息，适当运动",
      "如有不适请立即停药并就医",
    ],
    aiPowered: false,
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("收到病症诊疗请求")

    const body = await request.json()
    const { symptoms, age, gender, medicalHistory } = body

    console.log("诊疗请求数据:", {
      symptoms: symptoms?.substring(0, 100),
      age,
      gender,
      hasHistory: !!medicalHistory,
    })

    // 验证输入数据
    if (!symptoms || typeof symptoms !== "string" || symptoms.trim().length === 0) {
      console.log("输入验证失败: 缺少症状描述")
      return NextResponse.json({ error: "请详细描述症状" }, { status: 400 })
    }

    if (symptoms.trim().length < 5) {
      console.log("输入验证失败: 症状描述过于简单")
      return NextResponse.json({ error: "请提供更详细的症状描述" }, { status: 400 })
    }

    const diagnosisRequest: DiagnosisRequest = {
      symptoms: symptoms.trim(),
      age: age?.trim(),
      gender: gender?.trim(),
      medicalHistory: medicalHistory?.trim(),
    }

    // 首先尝试使用 AI 诊疗
    try {
      console.log("开始 AI 智能诊疗...")
      const aiDiagnosis = await diagnosisWithAI(diagnosisRequest)
      console.log("AI 诊疗成功:", { diagnosis: aiDiagnosis.diagnosis.substring(0, 50) + "..." })
      return NextResponse.json(aiDiagnosis)
    } catch (aiError) {
      console.error("AI 诊疗失败，使用基础诊疗:", aiError)

      // AI 失败时使用基础诊疗
      const basicDiagnosis = getBasicDiagnosis(diagnosisRequest)
      console.log("基础诊疗完成:", { diagnosis: basicDiagnosis.diagnosis })

      return NextResponse.json({
        ...basicDiagnosis,
        precautions: ["AI 诊疗服务暂时不可用，以下为基础分析结果", ...basicDiagnosis.precautions],
      })
    }
  } catch (error) {
    console.error("病症诊疗失败:", error)

    const errorMessage = error instanceof Error ? error.message : "未知错误"

    return NextResponse.json(
      {
        error: "诊疗服务暂时不可用",
        details: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}
