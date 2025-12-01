// 数据库查询工具函数
import { executeQuery } from "./connection"

export async function query<T = any>(sql: string, params: any[] = []): Promise<T> {
  return executeQuery<T>(sql, params)
}

// 导出常用的查询函数
export { executeQuery } from "./connection"
