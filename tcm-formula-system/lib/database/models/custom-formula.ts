import { executeQuery, executeTransaction } from "../connection"

export interface CustomFormula {
  id: number
  user_id: number
  name: string
  description?: string
  ai_evaluation?: string
  evaluation_score?: number
  created_at: string
}

export interface CustomFormulaComposition {
  id: number
  custom_formula_id: number
  herb_id: number
  herb_name?: string
  dosage: string
  role: string
}

export interface CreateCustomFormulaData {
  user_id: number
  name: string
  description?: string
  compositions: Array<{
    herb_id: number
    dosage: string
    role: string
  }>
  ai_evaluation?: any
  evaluation_score?: number
}

export class CustomFormulaModel {
  // 创建自定义方剂
  static async create(data: CreateCustomFormulaData): Promise<CustomFormula> {
    return await executeTransaction(async (connection) => {
      // 插入方剂基本信息
      const [result] = (await connection.execute(
        `INSERT INTO custom_formulas (user_id, name, description, ai_evaluation, evaluation_score, created_at) 
         VALUES (?, ?, ?, ?, ?, NOW())`,
        [
          data.user_id,
          data.name,
          data.description || null,
          data.ai_evaluation ? JSON.stringify(data.ai_evaluation) : null,
          data.evaluation_score || null,
        ],
      )) as any

      const formulaId = result.insertId

      // 插入组成信息
      for (const comp of data.compositions) {
        await connection.execute(
          "INSERT INTO custom_formula_compositions (custom_formula_id, herb_id, dosage, role) VALUES (?, ?, ?, ?)",
          [formulaId, comp.herb_id, comp.dosage, comp.role],
        )
      }

      // 返回创建的方剂
      const [formulas] = (await connection.execute("SELECT * FROM custom_formulas WHERE id = ?", [formulaId])) as any

      return formulas[0]
    })
  }

  // 根据ID查找自定义方剂
  static async findById(id: number): Promise<CustomFormula | null> {
    const formulas = await executeQuery<CustomFormula[]>("SELECT * FROM custom_formulas WHERE id = ?", [id])
    return formulas[0] || null
  }

  // 获取用户的自定义方剂列表
  static async getUserFormulas(userId: number): Promise<CustomFormula[]> {
    return await executeQuery<CustomFormula[]>(
      "SELECT * FROM custom_formulas WHERE user_id = ? ORDER BY created_at DESC",
      [userId],
    )
  }

  // 获取方剂组成
  static async getCompositions(formulaId: number): Promise<CustomFormulaComposition[]> {
    return await executeQuery<CustomFormulaComposition[]>(
      `SELECT cfc.*, h.name as herb_name 
       FROM custom_formula_compositions cfc 
       JOIN herbs h ON cfc.herb_id = h.id 
       WHERE cfc.custom_formula_id = ?`,
      [formulaId],
    )
  }

  // 更新方剂
  static async update(id: number, data: Partial<CreateCustomFormulaData>): Promise<void> {
    const { compositions, ...formulaData } = data

    await executeTransaction(async (connection) => {
      // 更新方剂基本信息
      if (Object.keys(formulaData).length > 0) {
        const fields = Object.keys(formulaData)
          .map((key) => `${key} = ?`)
          .join(", ")
        const values = Object.values(formulaData)

        await connection.execute(`UPDATE custom_formulas SET ${fields} WHERE id = ?`, [...values, id])
      }

      // 更新组成信息
      if (compositions) {
        // 删除旧的组成
        await connection.execute("DELETE FROM custom_formula_compositions WHERE custom_formula_id = ?", [id])

        // 插入新的组成
        for (const comp of compositions) {
          await connection.execute(
            "INSERT INTO custom_formula_compositions (custom_formula_id, herb_id, dosage, role) VALUES (?, ?, ?, ?)",
            [id, comp.herb_id, comp.dosage, comp.role],
          )
        }
      }
    })
  }

  // 删除方剂
  static async delete(id: number): Promise<void> {
    await executeQuery("DELETE FROM custom_formulas WHERE id = ?", [id])
  }

  // 获取用户统计
  static async getUserStats(userId: number) {
    const stats = await executeQuery<any[]>(
      `
      SELECT 
        COUNT(*) as total_formulas,
        AVG(evaluation_score) as avg_score,
        MAX(evaluation_score) as best_score
      FROM custom_formulas 
      WHERE user_id = ?
    `,
      [userId],
    )

    return stats[0] || { total_formulas: 0, avg_score: 0, best_score: 0 }
  }
}
