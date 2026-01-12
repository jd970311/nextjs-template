import CredentialsProvider from "next-auth/providers/credentials";
import GitHubProvider from "next-auth/providers/github"
import type { NextAuthOptions } from "next-auth"
import pool from '@/config/db'
import { comparePassword } from '@/utils'

export const options: NextAuthOptions = {
  // NextAuth 需要 secret 来加密 JWT token
  // 如果没有设置，NextAuth 会报错
  secret: process.env.NEXTAUTH_SECRET,
  // Configure one or more authentication providers
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_ID || '',
      clientSecret: process.env.GITHUB_SECRET || ''
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "Enter your email" },
        password: { label: "Password", type: "password", placeholder: "Enter your password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('CredentialsSignin');
        }

        let client;
        try {
          client = await pool.connect();
          // 先根据邮箱查询用户
          const query = "SELECT * FROM users WHERE email = $1";
          const result = await client.query(query, [credentials.email]);

          if (result.rows.length === 0) {
            // 用户不存在，抛出特定错误以便前端区分
            throw new Error('UserNotFound');
          }
          const user = result.rows[0];
          // 使用 bcrypt 比较明文密码和数据库中的哈希密码
          const isPasswordValid = await comparePassword(credentials.password, user.password);
          if (!isPasswordValid) {
            // 密码错误，抛出特定错误以便前端区分
            throw new Error('InvalidPassword');
          }
          return {
            id: user.id?.toString() || user.email,
            email: user.email,
          };
        } catch (error) {
          // 如果是我们自定义的错误，直接抛出
          if (error instanceof Error &&
            (error.message === 'UserNotFound' || error.message === 'InvalidPassword')) {
            throw error;
          }
          // 其他错误统一处理
          throw new Error('CredentialsSignin');
        } finally {
          // 确保在所有情况下都释放客户端连接
          if (client) {
            client.release();
          }
        }
      }
    }),
  ],
  pages: {
    signIn: "/signin",
  },
}