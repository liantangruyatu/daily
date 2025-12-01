import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key-for-tcm-platform-2024"

export interface JWTPayload {
  userId: number
  username: string
  email: string
  role: string
  iat?: number
  exp?: number
}

export function generateToken(payload: Omit<JWTPayload, "iat" | "exp">): string {
  try {
    return jwt.sign(payload, JWT_SECRET, {
      expiresIn: "7d", // 7天过期
      issuer: "tcm-platform",
    })
  } catch (error) {
    console.error("生成JWT token失败:", error)
    throw new Error("Token生成失败")
  }
}

export function verifyToken(token: string): JWTPayload {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: "tcm-platform",
    }) as JWTPayload

    // 验证必要字段
    if (!decoded.userId || !decoded.username || !decoded.role) {
      throw new Error("Token payload不完整")
    }

    return decoded
  } catch (error) {
    console.error("JWT token验证失败:", error)
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error("Token已过期")
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new Error("Token无效")
    } else {
      throw new Error("Token验证失败")
    }
  }
}

export function refreshToken(token: string): string {
  try {
    const decoded = verifyToken(token)
    // 生成新的token
    return generateToken({
      userId: decoded.userId,
      username: decoded.username,
      email: decoded.email,
      role: decoded.role,
    })
  } catch (error) {
    console.error("刷新token失败:", error)
    throw new Error("Token刷新失败")
  }
}
