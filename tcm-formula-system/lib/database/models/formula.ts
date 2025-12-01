import { executeQuery } from "../connection"

export interface Formula {
  id: number
  name: string
  pinyin: string
  source: string
  category: string
  effects: string
  indications: string
  composition_principle: string
  preparation_method?: string
  usage_dosage?: string
  contraindications?: string
  clinical_applications?: string
  created_at: string
}

export interface CreateFormulaData {
  name: string
  pinyin: string
  source: string
  category: string
  effects: string
  indications: string
  composition_principle: string
  preparation_method?: string
  usage_dosage?: string
  contraindications?: string
  clinical_applications?: string
}

export interface FormulaComposition {
  id: number
  formula_id: number
  herb_id: number
  herb_name: string
  role: "君药" | "臣药" | "佐药" | "使药"
  dosage: string
  notes?: string
}

export interface FormulaFilters {
  search?: string
  category?: string
}

export class FormulaModel {
  // 创建方剂
  static async create(data: CreateFormulaData): Promise<Formula> {
    const result = await executeQuery<any>(
      `INSERT INTO formulas (name, pinyin, source, category, effects, indications, composition_principle, preparation_method, usage_dosage, contraindications, clinical_applications, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        data.name,
        data.pinyin,
        data.source,
        data.category,
        data.effects,
        data.indications,
        data.composition_principle,
        data.preparation_method || null,
        data.usage_dosage || null,
        data.contraindications || null,
        data.clinical_applications || null,
      ],
    )

    return await this.findById(result.insertId)
  }

  // 根据ID查找方剂
  static async findById(id: number): Promise<Formula | null> {
    const formulas = await executeQuery<Formula[]>("SELECT * FROM formulas WHERE id = ?", [id])
    return formulas[0] || null
  }

  // 获取所有方剂（带筛选）
  static async getAll(filters: FormulaFilters = {}): Promise<Formula[]> {
    const { search = "", category = "all" } = filters

    const whereConditions = []
    const queryParams = []

    if (search) {
      whereConditions.push("(name LIKE ? OR effects LIKE ? OR indications LIKE ?)")
      queryParams.push(`%${search}%`, `%${search}%`, `%${search}%`)
    }

    if (category !== "all") {
      whereConditions.push("category = ?")
      queryParams.push(category)
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : ""

    return await executeQuery<Formula[]>(`SELECT * FROM formulas ${whereClause} ORDER BY name`, queryParams)
  }

  // 获取方剂组成
  static async getCompositions(formulaId: number): Promise<FormulaComposition[]> {
    return await executeQuery<FormulaComposition[]>(
      `SELECT fc.*, h.name as herb_name 
       FROM formula_compositions fc 
       JOIN herbs h ON fc.herb_id = h.id 
       WHERE fc.formula_id = ? 
       ORDER BY 
         CASE fc.role 
           WHEN '君药' THEN 1 
           WHEN '臣药' THEN 2 
           WHEN '佐药' THEN 3 
           WHEN '使药' THEN 4 
         END`,
      [formulaId],
    )
  }

  // 添加方剂组成
  static async addComposition(
    formulaId: number,
    herbId: number,
    role: string,
    dosage: string,
    notes?: string,
  ): Promise<void> {
    await executeQuery(
      "INSERT INTO formula_compositions (formula_id, herb_id, role, dosage, notes) VALUES (?, ?, ?, ?, ?)",
      [formulaId, herbId, role, dosage, notes || null],
    )
  }

  // 更新方剂
  static async update(id: number, data: Partial<CreateFormulaData>): Promise<void> {
    const fields = Object.keys(data)
      .map((key) => `${key} = ?`)
      .join(", ")
    const values = Object.values(data)

    await executeQuery(`UPDATE formulas SET ${fields} WHERE id = ?`, [...values, id])
  }

  // 删除方剂
  static async delete(id: number): Promise<void> {
    await executeQuery("DELETE FROM formulas WHERE id = ?", [id])
  }

  // 获取方剂分类
  static async getCategories(): Promise<string[]> {
    const result = await executeQuery<any[]>("SELECT DISTINCT category FROM formulas ORDER BY category")
    return result.map((row) => row.category)
  }

  // 获取相关方剂
  static async getRelated(formulaId: number, category: string, limit = 5): Promise<Formula[]> {
    return await executeQuery<Formula[]>(
      "SELECT * FROM formulas WHERE category = ? AND id != ? ORDER BY RAND() LIMIT ?",
      [category, formulaId, limit],
    )
  }
}
