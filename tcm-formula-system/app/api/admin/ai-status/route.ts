import { type NextRequest, NextResponse } from "next/server"

// DMX API 配置 - 修正为正确的 .cn 域名
const DMXAPI_BASE_URL = "https://www.dmxapi.cn/v1"
const DMXAPI_KEY = "sk-Jo7vPZCqX3CZfpiPA71oS0ORqXWLsFnZuHNBLGCYsn2qPWBg"

export async function POST(request: NextRequest) {
  try {
    console.log("检查 DMX API 连接状态...")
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
            content: "你是一个AI助手，请简单回复确认连接正常。",
          },
          {
            role: "user",
            content: "请回复'连接正常'确认API工作状态。",
          },
        ],
        max_tokens: 50,
        temperature: 0.1,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("DMX API 连接失败:", response.status, errorText)

      return NextResponse.json(
        {
          connected: false,
          error: `API 请求失败: ${response.status}`,
          details: errorText,
        },
        { status: 500 },
      )
    }

    const data = await response.json()
    const aiResponse = data.choices[0]?.message?.content

    console.log("DMX API 连接成功:", aiResponse)

    return NextResponse.json({
      connected: true,
      model: "gpt-4o-mini",
      response: aiResponse,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("检查 AI 状态失败:", error)

    const errorMessage = error instanceof Error ? error.message : "未知错误"

    return NextResponse.json(
      {
        connected: false,
        error: "网络连接失败",
        details: errorMessage,
      },
      { status: 500 },
    )
  }
}
