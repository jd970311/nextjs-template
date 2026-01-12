import pool from '@/config/db'
import { NextResponse } from 'next/server'
import { hashPassword } from '@/utils'

export async function POST(request: Request) {
  let client
  try {
    const body = await request.json()
    const { email, password } = body

    // 验证输入
    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required' },
        { status: 400 }
      )
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      )
    }

    // 验证密码强度
    if (password.length < 8) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 8 characters long' },
        { status: 400 }
      )
    }

    // 检查密码复杂度（至少包含字母和数字）
    const hasLetter = /[a-zA-Z]/.test(password)
    const hasNumber = /[0-9]/.test(password)
    if (!hasLetter || !hasNumber) {
      return NextResponse.json(
        { success: false, message: 'Password must contain both letters and numbers' },
        { status: 400 }
      )
    }

    try {
      client = await pool.connect()

      // 检查邮箱是否已存在
      const checkQuery = "SELECT * FROM users WHERE email = $1"
      const checkResult = await client.query(checkQuery, [email])

      if (checkResult.rows.length > 0) {
        return NextResponse.json(
          { success: false, message: 'Email already exists' },
          { status: 409 }
        )
      }

      // 加密密码后执行插入
      const hashedPassword = await hashPassword(password)
      const insertQuery = "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email"
      const result = await client.query(insertQuery, [email, hashedPassword])
      return NextResponse.json({
        success: true,
        message: 'Registration successful',
        data: {
          id: result.rows[0].id,
          email: result.rows[0].email,
        },
      })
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
      if (client) {
        client.release()
      }
    }
  } catch (error) {
    // 处理 JSON 解析错误或其他请求错误
    console.error('Request error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Invalid request format',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 400 }
    )
  }
}

