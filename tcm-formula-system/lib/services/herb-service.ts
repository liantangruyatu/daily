import { HerbModel, type CreateHerbData, type HerbFilters } from "../database/models/herb"

export class HerbService {
  // 获取所有中药材
  static async getAll(filters?: HerbFilters) {
    return await HerbModel.getAll(filters)
  }

  // 根据ID获取中药材
  static async getById(id: number) {
    const herb = await HerbModel.findById(id)
    if (!herb) {
      throw new Error("中药材不存在")
    }

    // 获取相关方剂（包含此药材的方剂）
    const relatedFormulas = await this.getRelatedFormulas(id)

    return { herb, relatedFormulas }
  }

  // 创建中药材
  static async create(data: CreateHerbData) {
    // 验证数据
    this.validateHerbData(data)
    return await HerbModel.create(data)
  }

  // 更新中药材
  static async update(id: number, data: Partial<CreateHerbData>) {
    const herb = await HerbModel.findById(id)
    if (!herb) {
      throw new Error("中药材不存在")
    }

    await HerbModel.update(id, data)
    return await HerbModel.findById(id)
  }

  // 删除中药材
  static async delete(id: number) {
    const herb = await HerbModel.findById(id)
    if (!herb) {
      throw new Error("中药材不存在")
    }

    await HerbModel.delete(id)
  }

  // 获取分类列表
  static async getCategories() {
    return await HerbModel.getCategories()
  }

  // 获取药性列表
  static async getNatures() {
    return await HerbModel.getNatures()
  }

  // 获取相关方剂
  private static async getRelatedFormulas(herbId: number) {
    // 这里可以查询包含此药材的方剂
    // 暂时返回空数组，后续可以实现
    return []
  }

  // 验证中药材数据
  private static validateHerbData(data: CreateHerbData) {
    if (!data.name || data.name.trim().length === 0) {
      throw new Error("中药材名称不能为空")
    }

    if (!data.category || data.category.trim().length === 0) {
      throw new Error("药物分类不能为空")
    }

    if (!data.nature || data.nature.trim().length === 0) {
      throw new Error("药性不能为空")
    }

    if (!data.effects || data.effects.trim().length === 0) {
      throw new Error("功效不能为空")
    }
  }
}
