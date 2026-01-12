import pool from '@/config/db'
import { NextResponse, NextRequest } from 'next/server'
export const POST = async (request: NextRequest) => {
  const { name, address, state } = await request.json()
  try {
    // RETURNING id, name, address, state 返回插入的 id, name, address, state
    const query = 'INSERT INTO venues (name, address, state) VALUES ($1, $2, $3) RETURNING id, name, address, state'
    // pool.query 相当于执行 pool.connect() 然后执行 query 然后 release()
    const result = await pool.query(query, [name, address, state])// 返回结果  
    console.log(result, 222);
    return NextResponse.json({ success: true, message: 'Venue created successfully', data: result.rows[0] })
  } catch (error: any) {
    console.log(error, 111);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 })
  }
}