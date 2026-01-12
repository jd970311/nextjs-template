import pool from '@/config/db'
import { NextResponse } from 'next/server'
import { comparePassword } from '@/utils'

export async function POST(request: Request) {
  const { email, password } = await request.json()

  // 验证输入
  if (!email || !password) {
    return NextResponse.json(
      { success: false, message: 'Email and password are required' },
      { status: 400 }
    )
  }

  let client
  try {
    client = await pool.connect()

    // 登录：先根据邮箱查询用户，然后使用 bcrypt 验证密码
    const query = "SELECT * FROM users WHERE email = $1"
    const result = await client.query(query, [email])

    if (result.rows.length > 0) {
      const user = result.rows[0]
      // 使用 bcrypt 比较明文密码和数据库中的哈希密码
      const isPasswordValid = await comparePassword(password, user.password)

      if (isPasswordValid) {
        return NextResponse.json({
          success: true,
          message: 'Login successful',
          data: {
            id: user.id,
            email: user.email,
          },
        })
      } else {
        return NextResponse.json(
          { success: false, message: 'Invalid email or password' },
          { status: 401 }
        )
      }
    } else {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password' },
        { status: 401 }
      )
    }
  } catch (error) {
    console.error('Database error:', error)
    return NextResponse.json(
      {
        success: false,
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
}