import { executeQuery } from "../connection"

export interface Favorite {
  id: number
  user_id: number
  formula_id?: number
  herb_id?: number
  type: "formula" | "herb"
  created_at: string
}

export interface FavoriteWithDetails extends Favorite {
  name: string
  category?: string
}

export class FavoriteModel {
  // 添加收藏
  static async add(userId: number, itemId: number, type: "formula" | "herb"): Promise<void> {
    const field = type === "formula" ? "formula_id" : "herb_id"

    await executeQuery(
      `INSERT IGNORE INTO user_favorites (user_id, ${field}, type, created_at) VALUES (?, ?, ?, NOW())`,
      [userId, itemId, type],
    )
  }

  // 移除收藏
  static async remove(userId: number, itemId: number, type: "formula" | "herb"): Promise<void> {
    const field = type === "formula" ? "formula_id" : "herb_id"

    await executeQuery(`DELETE FROM user_favorites WHERE user_id = ? AND ${field} = ? AND type = ?`, [
      userId,
      itemId,
      type,
    ])
  }

  // 检查是否已收藏
  static async isFavorited(userId: number, itemId: number, type: "formula" | "herb"): Promise<boolean> {
    const field = type === "formula" ? "formula_id" : "herb_id"

    const result = await executeQuery<any[]>(
      `SELECT id FROM user_favorites WHERE user_id = ? AND ${field} = ? AND type = ?`,
      [userId, itemId, type],
    )

    return result.length > 0
  }

  // 获取用户收藏列表
  static async getUserFavorites(userId: number): Promise<FavoriteWithDetails[]> {
    const formulas = await executeQuery<any[]>(
      `
      SELECT uf.*, f.name, f.category, 'formula' as type
      FROM user_favorites uf
      JOIN formulas f ON uf.formula_id = f.id
      WHERE uf.user_id = ? AND uf.type = 'formula'
      ORDER BY uf.created_at DESC
    `,
      [userId],
    )

    const herbs = await executeQuery<any[]>(
      `
      SELECT uf.*, h.name, h.category, 'herb' as type
      FROM user_favorites uf
      JOIN herbs h ON uf.herb_id = h.id
      WHERE uf.user_id = ? AND uf.type = 'herb'
      ORDER BY uf.created_at DESC
    `,
      [userId],
    )

    return [...formulas, ...herbs]
  }

  // 获取收藏统计
  static async getStats(userId: number) {
    const stats = await executeQuery<any[]>(
      `
      SELECT 
        type,
        COUNT(*) as count
      FROM user_favorites 
      WHERE user_id = ? 
      GROUP BY type
    `,
      [userId],
    )

    return {
      formulas: stats.find((s) => s.type === "formula")?.count || 0,
      herbs: stats.find((s) => s.type === "herb")?.count || 0,
    }
  }
}
