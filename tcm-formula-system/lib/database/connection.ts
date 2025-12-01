import mysql from "mysql2/promise"

// 数据库配置 - 修改默认数据库名称为 tcm_formula_system
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "root",
  database: process.env.DB_NAME || "tcm_formula_system", // 修改这里
  port: Number(process.env.DB_PORT) || 3306,
  charset: "utf8mb4",
  connectTimeout: 60000,
  acquireTimeout: 60000,
  timeout: 60000,
}

// 连接池
let pool: mysql.Pool | null = null

export function getPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    })

    console.log("🔧 数据库连接池已创建:", {
      host: dbConfig.host,
      user: dbConfig.user,
      database: dbConfig.database,
      port: dbConfig.port,
    })
  }
  return pool
}

// 测试数据库连接
export async function testConnection(): Promise<boolean> {
  try {
    const connection = await getPool().getConnection()
    await connection.ping()
    connection.release()
    console.log("✅ 数据库连接成功:", dbConfig.database)
    return true
  } catch (error: any) {
    console.error("❌ 数据库连接失败:", error.message)
    return false
  }
}

// 执行查询
export async function executeQuery<T = any>(sql: string, params: any[] = []): Promise<T> {
  const connection = await getPool().getConnection()
  try {
    console.log("🔍 执行SQL:", sql.substring(0, 100) + (sql.length > 100 ? "..." : ""))
    console.log("📝 参数:", params)

    const [results] = await connection.execute(sql, params)
    console.log("✅ 查询成功")
    return results as T
  } catch (error) {
    console.error("❌ 数据库查询失败:", { sql, params, error })
    throw error
  } finally {
    connection.release()
  }
}

// 执行事务
export async function executeTransaction<T>(callback: (connection: mysql.PoolConnection) => Promise<T>): Promise<T> {
  const connection = await getPool().getConnection()
  try {
    await connection.beginTransaction()
    console.log("🔄 开始事务")

    const result = await callback(connection)

    await connection.commit()
    console.log("✅ 事务提交成功")
    return result
  } catch (error) {
    await connection.rollback()
    console.error("❌ 事务回滚:", error)
    throw error
  } finally {
    connection.release()
  }
}

// 检查数据库和表是否存在
export async function checkDatabaseAndTables(): Promise<boolean> {
  try {
    const connection = await getPool().getConnection()

    // 检查数据库是否存在
    const [databases] = (await connection.execute(
      "SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = ?",
      [dbConfig.database],
    )) as any[]

    if (databases.length === 0) {
      console.error(`❌ 数据库 ${dbConfig.database} 不存在`)
      connection.release()
      return false
    }

    // 检查关键表是否存在
    const [tables] = (await connection.execute(
      "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME IN ('users', 'herbs', 'formulas')",
      [dbConfig.database],
    )) as any[]

    connection.release()

    if (tables.length < 3) {
      console.error(`❌ 数据库 ${dbConfig.database} 中缺少关键表`)
      console.log(
        "📋 现有表:",
        tables.map((t: any) => t.TABLE_NAME),
      )
      return false
    }

    console.log("✅ 数据库和表检查通过")
    return true
  } catch (error) {
    console.error("❌ 数据库检查失败:", error)
    return false
  }
}
