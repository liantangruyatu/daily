import { FormulaModel, type CreateFormulaData, type FormulaFilters } from "../database/models/formula"

export class FormulaService {
  // 获取所有方剂
  static async getAll(filters?: FormulaFilters) {
    return await FormulaModel.getAll(filters)
  }

  // 根据ID获取方剂详情
  static async getById(id: number) {
    const formula = await FormulaModel.findById(id)
    if (!formula) {
      throw new Error("方剂不存在")
    }

    // 获取方剂组成
    const compositions = await FormulaModel.getCompositions(id)

    // 获取相关方剂
    const relatedFormulas = await FormulaModel.getRelated(id, formula.category, 3)

    return { formula, compositions, relatedFormulas }
  }

  // 创建方剂
  static async create(data: CreateFormulaData) {
    // 验证数据
    this.validateFormulaData(data)
    return await FormulaModel.create(data)
  }

  // 更新方剂
  static async update(id: number, data: Partial<CreateFormulaData>) {
    const formula = await FormulaModel.findById(id)
    if (!formula) {
      throw new Error("方剂不存在")
    }

    await FormulaModel.update(id, data)
    return await FormulaModel.findById(id)
  }

  // 删除方剂
  static async delete(id: number) {
    const formula = await FormulaModel.findById(id)
    if (!formula) {
      throw new Error("方剂不存在")
    }

    await FormulaModel.delete(id)
  }

  // 添加方剂组成
  static async addComposition(formulaId: number, herbId: number, role: string, dosage: string, notes?: string) {
    const formula = await FormulaModel.findById(formulaId)
    if (!formula) {
      throw new Error("方剂不存在")
    }

    await FormulaModel.addComposition(formulaId, herbId, role, dosage, notes)
  }

  // 获取分类列表
  static async getCategories() {
    return await FormulaModel.getCategories()
  }

  // 验证方剂数据
  private static validateFormulaData(data: CreateFormulaData) {
    if (!data.name || data.name.trim().length === 0) {
      throw new Error("方剂名称不能为空")
    }

    if (!data.category || data.category.trim().length === 0) {
      throw new Error("方剂分类不能为空")
    }

    if (!data.effects || data.effects.trim().length === 0) {
      throw new Error("功效不能为空")
    }

    if (!data.composition_principle || data.composition_principle.trim().length === 0) {
      throw new Error("配伍原理不能为空")
    }
  }
}
