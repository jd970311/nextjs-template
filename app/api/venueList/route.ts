import pool from '@/config/db'
import { NextResponse, NextRequest } from 'next/server'
// 获取数据
export const GET = async () => {
  try {
    const query = 'SELECT * FROM venues'
    const result = await pool.query(query)
    return NextResponse.json({ success: true, message: 'Venue list fetched successfully', data: result.rows })
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  }
}
// 修改数据
export const PUT = async (request: NextRequest) => {
  const { id, name, address, state } = await request.json()
  try {
    const query = 'UPDATE venues SET name = $1, address = $2, state = $3 WHERE id = $4 RETURNING *'
    const result = await pool.query(query, [name, address, state, id])

    return NextResponse.json({ success: true, message: 'Venue updated successfully', data: result.rows[0] })
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  }
}
// 删除数据
export const DELETE = async (request: NextRequest) => {
  const id = await request.nextUrl.searchParams.get('id')
  try {
    const query = 'DELETE FROM venues WHERE id = $1 '
    await pool.query(query, [id])
    return NextResponse.json({ success: true, message: 'Venue deleted successfully' })
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  }
}