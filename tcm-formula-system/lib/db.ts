import mysql from "mysql2/promise"

// 数据库连接配置 - 使用固定配置确保连接成功
const dbConfig = {
  host: "localhost",
  user: "root",
  password: "root", // 请根据您的实际密码修改
  database: "your_new_database_name",
  port: 3306,
  charset: "utf8mb4",
  connectTimeout: 60000,
  acquireTimeout: 60000,
  timeout: 60000,
}

console.log("🔧 数据库配置:", {
  host: dbConfig.host,
  user: dbConfig.user,
  database: dbConfig.database,
  port: dbConfig.port,
})

// 创建连接池
let pool: mysql.Pool | null = null

function createPool() {
  if (!pool) {
    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 5, // 减少连接数
      queueLimit: 0,
    })
  }
  return pool
}

// 测试数据库连接
export async function testConnection() {
  try {
    const testPool = createPool()
    const connection = await testPool.getConnection()

    console.log("🔍 正在测试数据库连接...")
    await connection.ping()
    console.log("✅ 数据库连接成功")

    connection.release()
    return true
  } catch (error: any) {
    console.error("❌ 数据库连接失败:")
    console.error("错误代码:", error.code)
    console.error("错误信息:", error.message)
    console.error("完整错误:", error)

    // 提供具体的解决建议
    if (error.code === "ECONNREFUSED") {
      console.error("💡 建议: MySQL服务可能未启动，请检查MySQL服务状态")
    } else if (error.code === "ER_ACCESS_DENIED_ERROR") {
      console.error("💡 建议: 用户名或密码错误，请检查数据库凭据")
    } else if (error.code === "ER_BAD_DB_ERROR") {
      console.error("💡 建议: 数据库不存在，请先创建数据库")
    }

    return false
  }
}

// 执行查询
export async function query(sql: string, params: any[] = []) {
  let connection: mysql.PoolConnection | null = null

  try {
    const queryPool = createPool()
    connection = await queryPool.getConnection()

    console.log("🔍 执行SQL:", sql.substring(0, 100) + (sql.length > 100 ? "..." : ""))
    console.log("📝 参数:", params)

    const [results] = await connection.execute(sql, params)
    console.log("✅ 查询成功")

    return results
  } catch (error: any) {
    console.error("❌ 数据库查询失败:")
    console.error("SQL:", sql)
    console.error("参数:", params)
    console.error("错误:", error)
    throw error
  } finally {
    if (connection) {
      connection.release()
    }
  }
}

// 简化的事务处理
export async function transaction(callback: (connection: mysql.PoolConnection) => Promise<any>) {
  const transactionPool = createPool()
  const connection = await transactionPool.getConnection()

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

// 创建数据库（如果不存在）
export async function createDatabaseIfNotExists() {
  try {
    // 先连接到MySQL服务器（不指定数据库）
    const tempConfig = {
      ...dbConfig,
      database: undefined, // 不指定数据库
    }

    const tempConnection = await mysql.createConnection(tempConfig)

    // 创建数据库
    await tempConnection.execute(
      `CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    )
    console.log(`✅ 数据库 ${dbConfig.database} 已创建或已存在`)

    await tempConnection.end()
    return true
  } catch (error) {
    console.error("❌ 创建数据库失败:", error)
    return false
  }
}

export default { query, testConnection, transaction, createDatabaseIfNotExists }
