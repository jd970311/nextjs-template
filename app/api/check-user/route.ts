import pool from '@/config/db'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  let client
  try {
    const body = await request.json()

    const { email } = body

    // 验证输入
    if (!email) {
      return NextResponse.json(
        { exists: false, message: 'Email is required' },
        { status: 400 }
      )
    }

    try {
      client = await pool.connect()

      // 检查用户是否存在
      const query = "SELECT id FROM users WHERE email = $1"
      const result = await client.query(query, [email])
      console.log(result, 123);

      return NextResponse.json({
        exists: result.rows.length > 0,
      })
    } catch (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        {
          exists: false,
          message: 'Database connection failed',
          details: error instanceof Error ? error.message : 'Unknown error',
        },
        { status: 500 }
      )
    } finally {
      // 确保在所有情况下都释放客户端连接
      if (client) {
        client.release()
      }
    }
  } catch (error) {
    // 处理 JSON 解析错误或其他请求错误
    console.error('Request error:', error)
    return NextResponse.json(
      {
        exists: false,
        message: 'Invalid request format',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 400 }
    )
  }
}

