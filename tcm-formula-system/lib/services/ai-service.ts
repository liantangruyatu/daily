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

interface FormulaEvaluation {
  score: number
  analysis: string
  suggestions: string[]
  warnings: string[]
  efficacy?: string
  indications?: string
  aiPowered: boolean
}

interface CustomFormula {
  name: string
  description: string
  compositions: HerbComposition[]
}

// 创建DMX API客户端
function createDMXClient() {
  return {
    async generateText(prompt: string): Promise<string> {
      try {
        const response = await fetch(`${DMXAPI_BASE_URL}/chat/completions`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${DMXAPI_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gpt-4o-mini", // 使用更经济的模型
            messages: [
              {
                role: "system",
                content:
                  "你是一位资深的中医药专家，精通中药方剂配伍理论。请基于传统中医理论对方剂进行专业评估，回答要专业、准确、实用。",
              },
              {
                role: "user",
                content: prompt,
              },
            ],
            max_tokens: 1500,
            temperature: 0.3, // 降低随机性，提高准确性
          }),
        })

        if (!response.ok) {
          throw new Error(`DMX API请求失败: ${response.status}`)
        }

        const data = await response.json()
        return data.choices[0]?.message?.content || "评估失败"
      } catch (error) {
        console.error("DMX API调用错误:", error)
        throw new Error("AI评估服务暂时不可用")
      }
    },
  }
}

export class AIService {
  private dmxClient = createDMXClient()

  /**
   * 评估自定义方剂的配伍合理性
   */
  async evaluateCustomFormula(formula: CustomFormula): Promise<FormulaEvaluation> {
    try {
      // 构建评估提示词
      const prompt = this.buildEvaluationPrompt(formula)

      // 调用DMX API进行评估
      const response = await this.dmxClient.generateText(prompt)

      // 解析AI响应
      const evaluation = this.parseEvaluationResponse(response)

      return {
        ...evaluation,
        aiPowered: true,
      }
    } catch (error) {
      console.error("方剂评估失败:", error)

      // 返回基础评估结果
      return this.getBasicEvaluation(formula)
    }
  }

  /**
   * 构建评估提示词
   */
  private buildEvaluationPrompt(formula: CustomFormula): string {
    const compositionText = formula.compositions
      .map((comp) => `${comp.herbName}(${comp.role}): ${comp.dosage}`)
      .join("、")

    return `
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
  "score": 评分,
  "analysis": "详细分析",
  "efficacy": "主要功效",
  "indications": "适应症",
  "warnings": ["注意事项1", "注意事项2"],
  "suggestions": ["建议1", "建议2"]
}
`
  }

  /**
   * 解析AI评估响应
   */
  private parseEvaluationResponse(response: string): Omit<FormulaEvaluation, "aiPowered"> {
    try {
      // 尝试提取JSON部分
      const jsonMatch = response.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        return {
          score: Math.min(10, Math.max(1, parsed.score || 5)),
          analysis: parsed.analysis || "配伍分析暂无",
          efficacy: parsed.efficacy,
          indications: parsed.indications,
          warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
          suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
        }
      }
    } catch (error) {
      console.error("解析AI响应失败:", error)
    }

    // 如果解析失败，从文本中提取信息
    return this.extractFromText(response)
  }

  /**
   * 从文本中提取评估信息
   */
  private extractFromText(text: string): Omit<FormulaEvaluation, "aiPowered"> {
    // 提取评分
    const scoreMatch = text.match(/评?分[：:]?\s*(\d+(?:\.\d+)?)/i)
    const score = scoreMatch ? Number.parseFloat(scoreMatch[1]) : 6

    // 提取建议
    const suggestions: string[] = []
    const suggestionMatches = text.match(/建议[：:]?\s*(.+?)(?=\n|$)/gi)
    if (suggestionMatches) {
      suggestionMatches.forEach((match) => {
        const suggestion = match.replace(/建议[：:]?\s*/i, "").trim()
        if (suggestion) suggestions.push(suggestion)
      })
    }

    // 提取警告
    const warnings: string[] = []
    const warningMatches = text.match(/(?:注意|禁忌|警告)[：:]?\s*(.+?)(?=\n|$)/gi)
    if (warningMatches) {
      warningMatches.forEach((match) => {
        const warning = match.replace(/(?:注意|禁忌|警告)[：:]?\s*/i, "").trim()
        if (warning) warnings.push(warning)
      })
    }

    return {
      score: Math.min(10, Math.max(1, score)),
      analysis: text.substring(0, 500) + (text.length > 500 ? "..." : ""),
      suggestions,
      warnings,
    }
  }

  /**
   * 获取基础评估结果（当AI服务不可用时）
   */
  private getBasicEvaluation(formula: CustomFormula): FormulaEvaluation {
    const compositions = formula.compositions
    let score = 5 // 基础分数

    // 基础评分逻辑
    const roles = compositions.map((c) => c.role).filter(Boolean)
    const uniqueRoles = new Set(roles)

    // 有君药加分
    if (roles.includes("君药")) score += 1

    // 角色配置合理加分
    if (uniqueRoles.size >= 2) score += 1
    if (uniqueRoles.size >= 3) score += 0.5

    // 药物数量合理性
    if (compositions.length >= 3 && compositions.length <= 12) score += 1

    // 基础分析
    const analysis = `
基础配伍分析：
- 方剂共有${compositions.length}味药物
- 包含${uniqueRoles.size}种不同药性角色
- ${roles.includes("君药") ? "配置了君药，" : ""}${roles.includes("臣药") ? "配置了臣药，" : ""}符合基本配伍原则
- 建议进一步完善配伍理论依据
`

    const suggestions = [
      "建议明确各药物的具体作用机制",
      "建议完善君臣佐使的配伍关系",
      "建议参考经典方剂的配伍经验",
      "建议咨询专业中医师进行指导",
    ]

    const warnings = [
      "请在专业中医师指导下使用",
      "注意观察用药后的身体反应",
      "如有不适请立即停药就医",
      "孕妇、儿童等特殊人群慎用",
    ]

    return {
      score: Math.min(10, score),
      analysis: analysis.trim(),
      suggestions,
      warnings,
      aiPowered: false,
    }
  }

  /**
   * 推荐相关中药材
   */
  async recommendHerbs(symptoms: string[], existingHerbs: string[] = []): Promise<string[]> {
    try {
      const prompt = `
基于以下症状推荐合适的中药材：
症状：${symptoms.join("、")}
已选药材：${existingHerbs.join("、")}

请推荐3-5味适合的中药材，要求：
1. 与症状相符
2. 与已选药材配伍合理
3. 避免配伍禁忌

请只返回药材名称，用逗号分隔。
`

      const response = await this.dmxClient.generateText(prompt)

      // 解析推荐结果
      const herbs = response
        .split(/[,，、\n]/)
        .map((herb) => herb.trim())
        .filter((herb) => herb && herb.length > 0 && herb.length < 10)
        .slice(0, 5)

      return herbs
    } catch (error) {
      console.error("中药材推荐失败:", error)
      return []
    }
  }

  /**
   * 检查配伍禁忌
   */
  async checkContraindications(herbNames: string[]): Promise<{
    hasContraindications: boolean
    warnings: string[]
    suggestions: string[]
  }> {
    try {
      const prompt = `
请检查以下中药材的配伍禁忌：
药材：${herbNames.join("、")}

请分析：
1. 是否存在配伍禁忌
2. 具体的禁忌情况
3. 改进建议

请以JSON格式返回：
{
  "hasContraindications": true/false,
  "warnings": ["禁忌1", "禁忌2"],
  "suggestions": ["建议1", "建议2"]
}
`

      const response = await this.dmxClient.generateText(prompt)

      try {
        const jsonMatch = response.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0])
          return {
            hasContraindications: parsed.hasContraindications || false,
            warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
            suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
          }
        }
      } catch (parseError) {
        console.error("解析禁忌检查结果失败:", parseError)
      }

      return {
        hasContraindications: false,
        warnings: [],
        suggestions: ["建议咨询专业中医师确认配伍安全性"],
      }
    } catch (error) {
      console.error("配伍禁忌检查失败:", error)
      return {
        hasContraindications: false,
        warnings: [],
        suggestions: ["AI服务暂时不可用，建议咨询专业中医师"],
      }
    }
  }

  /**
   * 生成学习建议
   */
  async generateStudyAdvice(
    userId: number,
    studyHistory: any[],
  ): Promise<{
    recommendations: string[]
    focusAreas: string[]
    nextSteps: string[]
  }> {
    try {
      const prompt = `
基于用户的学习历史，生成个性化学习建议：
学习记录：${JSON.stringify(studyHistory, null, 2)}

请提供：
1. 学习推荐
2. 重点关注领域
3. 下一步学习计划

请以JSON格式返回建议。
`

      const response = await this.dmxClient.generateText(prompt)

      // 解析建议
      try {
        const jsonMatch = response.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0])
          return {
            recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
            focusAreas: Array.isArray(parsed.focusAreas) ? parsed.focusAreas : [],
            nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps : [],
          }
        }
      } catch (parseError) {
        console.error("解析学习建议失败:", parseError)
      }

      return {
        recommendations: ["继续学习经典方剂", "加强中药材性味归经的理解"],
        focusAreas: ["配伍理论", "临床应用"],
        nextSteps: ["完成基础理论学习", "参与实践练习"],
      }
    } catch (error) {
      console.error("生成学习建议失败:", error)
      return {
        recommendations: ["建议系统性学习中医基础理论"],
        focusAreas: ["中药学基础", "方剂学基础"],
        nextSteps: ["从经典方剂开始学习"],
      }
    }
  }
}

// 导出单例实例
export const aiService = new AIService()
