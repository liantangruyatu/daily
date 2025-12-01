import { executeQuery } from "../connection"

export interface Herb {
  id: number
  name: string
  pinyin: string
  latin_name?: string
  category: string
  nature: string
  flavor: string
  meridian: string
  effects: string
  indications: string
  dosage: string
  contraindications?: string
  image_url?: string
  created_at: string
}

export interface CreateHerbData {
  name: string
  pinyin: string
  latin_name?: string
  category: string
  nature: string
  flavor: string
  meridian: string
  effects: string
  indications: string
  dosage: string
  contraindications?: string
  image_url?: string
}

export interface HerbFilters {
  search?: string
  category?: string
  nature?: string
}

export class HerbModel {
  // 创建中药材
  static async create(data: CreateHerbData): Promise<Herb> {
    const result = await executeQuery<any>(
      `INSERT INTO herbs (name, pinyin, latin_name, category, nature, flavor, meridian, effects, indications, dosage, contraindications, image_url, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        data.name,
        data.pinyin,
        data.latin_name || null,
        data.category,
        data.nature,
        data.flavor,
        data.meridian,
        data.effects,
        data.indications,
        data.dosage,
        data.contraindications || null,
        data.image_url || null,
      ],
    )

    return await this.findById(result.insertId)
  }

  // 根据ID查找中药材
  static async findById(id: number): Promise<Herb | null> {
    const herbs = await executeQuery<Herb[]>("SELECT * FROM herbs WHERE id = ?", [id])
    return herbs[0] || null
  }

  // 获取所有中药材（带筛选）
  static async getAll(filters: HerbFilters = {}): Promise<Herb[]> {
    const { search = "", category = "all", nature = "all" } = filters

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

    if (nature !== "all") {
      whereConditions.push("nature = ?")
      queryParams.push(nature)
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : ""

    return await executeQuery<Herb[]>(`SELECT * FROM herbs ${whereClause} ORDER BY name`, queryParams)
  }

  // 更新中药材
  static async update(id: number, data: Partial<CreateHerbData>): Promise<void> {
    const fields = Object.keys(data)
      .map((key) => `${key} = ?`)
      .join(", ")
    const values = Object.values(data)

    await executeQuery(`UPDATE herbs SET ${fields}, updated_at = NOW() WHERE id = ?`, [...values, id])
  }

  // 删除中药材
  static async delete(id: number): Promise<void> {
    await executeQuery("DELETE FROM herbs WHERE id = ?", [id])
  }

  // 获取中药材分类
  static async getCategories(): Promise<string[]> {
    const result = await executeQuery<any[]>("SELECT DISTINCT category FROM herbs ORDER BY category")
    return result.map((row) => row.category)
  }

  // 获取药性列表
  static async getNatures(): Promise<string[]> {
    const result = await executeQuery<any[]>("SELECT DISTINCT nature FROM herbs ORDER BY nature")
    return result.map((row) => row.nature)
  }
}
