# 项目完整梳理文档

## 📋 项目概述

这是一个基于 **Next.js 15** 的全栈应用模板，集成了用户认证系统、PostgreSQL 数据库和 HeroUI 组件库。

**项目名称**: next-app-template  
**版本**: 0.0.1  
**技术栈**: Next.js 15 + TypeScript + NextAuth + PostgreSQL + HeroUI + Tailwind CSS

---

## 🏗️ 项目架构

### 目录结构

```
next-app-template/
├── app/                          # Next.js App Router 目录
│   ├── api/                      # API 路由
│   │   ├── auth/
│   │   │   └── [...nextauth]/   # NextAuth 动态路由
│   │   │       ├── options.ts    # NextAuth 配置
│   │   │       └── route.ts     # NextAuth API 处理器
│   │   ├── signin/
│   │   │   └── route.ts         # 登录 API（仅处理登录）
│   │   └── register/
│   │       └── route.ts         # 注册 API（仅处理注册，包含密码强度验证）
│   ├── dashboard/
│   │   └── page.tsx             # 仪表板页面（受保护）
│   ├── home/
│   │   └── page.tsx             # 首页（受保护）
│   ├── signin/
│   │   └── page.tsx             # 登录/注册页面
│   ├── providers/
│   │   ├── authProvider.tsx     # NextAuth SessionProvider 包装器
│   │   └── providers.tsx        # HeroUI 和主题提供者
│   ├── layout.tsx               # 根布局
│   ├── page.tsx                 # 首页（公开）
│   ├── providers.tsx            # 客户端提供者
│   └── error.tsx                # 全局错误处理
├── components/
│   ├── nav/
│   │   └── header.tsx           # 导航栏组件（已实现登录/退出功能）
│   └── Toast.tsx                # Toast 通知组件
├── config/
│   ├── db.ts                    # PostgreSQL 数据库连接配置
│   ├── fonts.ts                 # 字体配置
│   └── site.ts                  # 网站配置（导航项、链接等）
├── types/
│   └── index.ts                 # TypeScript 类型定义（NextAuth 扩展）
├── utils/
│   └── index.ts                 # 工具函数（密码加密/验证）
├── styles/
│   └── globals.css              # 全局样式
├── public/                      # 静态资源
├── middleware.ts                # Next.js 中间件（路由保护）
├── next.config.js               # Next.js 配置
├── tsconfig.json                # TypeScript 配置
├── tailwind.config.js           # Tailwind CSS 配置
└── package.json                 # 项目依赖

```

---

## 🔑 核心功能模块

### 1. 认证系统 (Authentication)

#### 1.1 NextAuth 配置

- **位置**: `app/api/auth/[...nextauth]/options.ts`
- **功能**:
  - 配置了两种认证提供者：
    - **GitHub OAuth**: 使用 GitHub 账号登录
    - **Credentials**: 邮箱密码登录
  - 自定义登录页面路径: `/signin`
  - 数据库查询验证用户凭据
  - 使用 bcrypt 验证密码

#### 1.2 认证流程

**登录流程**:

1. 用户在 `/signin` 页面输入邮箱和密码
2. 前端调用 `signIn('credentials', ...)`
3. NextAuth 调用 `authorize` 函数
4. 从 PostgreSQL 查询用户
5. 使用 bcrypt 比较密码
6. 返回用户对象或 null
7. 成功则创建 session，跳转到 `/dashboard`

**注册流程**:

1. 用户在 `/signin` 页面切换到注册模式
2. 前端验证：邮箱格式、密码强度（至少8位，包含字母和数字）
3. 提交表单到 `/api/register` (POST)
4. 后端再次验证：邮箱格式、密码强度
5. 检查邮箱是否已存在
6. 使用 bcrypt 加密密码（盐值 10）
7. 插入新用户到数据库
8. 返回成功，提示用户登录

#### 1.3 认证相关文件

- `app/providers/authProvider.tsx`: 包装 NextAuth 的 SessionProvider
- `app/signin/page.tsx`: 登录/注册表单页面（使用 Formik + Yup）
- `app/api/signin/route.ts`: 注册 API 端点

---

### 2. 数据库配置

#### 2.1 PostgreSQL 连接

- **位置**: `config/db.ts`
- **配置**:
  ```typescript
  {
    user: 'postgres',
    host: 'localhost',
    database: 'next_auth',
    password: 'password123',
    port: 5432
  }
  ```
- **注意**: 生产环境应使用环境变量

#### 2.2 数据库表结构

根据代码推断，需要 `users` 表：

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL  -- bcrypt 哈希后的密码
);
```

---

### 3. 路由保护 (Middleware)

#### 3.1 中间件配置

- **位置**: `middleware.ts`
- **功能**:
  - 使用 `next-auth/middleware` 的 `withAuth` 包装所有路由
  - 排除路径：
    - `/api/signin` - 登录 API
    - `/api/register` - 注册 API
    - `/api/auth` - NextAuth API
    - `/_next/static` - 静态文件
    - `/_next/image` - 图片优化
    - `/favicon.ico` - 图标
  - 未认证用户自动重定向到 `/signin`

#### 3.2 受保护的页面

- `/dashboard` - 仪表板（需要登录）
- `/home` - 首页（需要登录，使用 `useSession({ required: true })`）

---

### 4. UI 组件系统

#### 4.1 HeroUI 集成

- **位置**: `app/providers.tsx`
- **功能**:
  - 包装 `HeroUIProvider` 提供组件上下文
  - 集成 `next-themes` 支持暗色/亮色主题
  - 默认主题: `dark`

#### 4.2 导航栏

- **位置**: `components/nav/header.tsx`
- **功能**:
  - 使用 HeroUI 的 Navbar 组件
  - 包含 Logo 和下拉菜单
  - 显示 "EVENT MANAGEMENT" 品牌名称
  - **已实现功能**:
    - 根据登录状态显示不同内容
    - 未登录：显示"登录"按钮
    - 已登录：显示用户头像、邮箱和下拉菜单
    - 下拉菜单包含：仪表板、首页、退出登录
    - 点击退出登录会清除 session 并跳转

#### 4.3 使用的 UI 库

项目使用了大量 HeroUI 组件：

- `@heroui/button`, `@heroui/input`, `@heroui/navbar`
- `@heroui/dropdown`, `@heroui/card` 等

---

### 5. 工具函数

#### 5.1 密码加密

- **位置**: `utils/index.ts`
- **函数**:
  - `hashPassword(password: string)`: 使用 bcrypt 加密密码（盐值 10）
  - `comparePassword(password, hashedPassword)`: 验证密码

#### 5.2 Toast 通知组件

- **位置**: `components/Toast.tsx`
- **功能**:
  - 显示成功、错误、信息类型的通知
  - 自动在 3 秒后关闭
  - 支持手动关闭
  - 使用 HeroUI 的 Alert 组件实现

---

### 6. 类型定义

#### 6.1 NextAuth 类型扩展

- **位置**: `types/index.ts`
- **扩展**:
  - `Session.user`: 添加 `id` 字段
  - `User`: 添加 `id` 字段
  - `JWT`: 添加 `id` 和 `accessToken` 字段

---

## 🔄 数据流

### 用户注册流程

```
用户输入 → Formik 验证 → POST /api/signin →
检查邮箱 → 加密密码 → 插入数据库 → 返回成功
```

### 用户登录流程

```
用户输入 → Formik 验证 → signIn('credentials') →
NextAuth authorize → 查询数据库 → 验证密码 →
创建 Session → 跳转 /dashboard
```

### 受保护路由访问

```
请求路由 → Middleware 拦截 → 检查 Session →
有 Session: 放行 | 无 Session: 重定向 /signin
```

---

## 📦 主要依赖

### 核心框架

- `next`: 15.5.9 - Next.js 框架
- `react`: 18.3.1 - React 库
- `typescript`: 5.6.3 - TypeScript 支持

### 认证

- `next-auth`: 4.24.13 - 认证解决方案

### 数据库

- `pg`: 8.16.3 - PostgreSQL 客户端
- `mongoose`: 9.1.1 - MongoDB 客户端（已安装但未使用）

### UI 组件

- `@heroui/*`: 2.x - HeroUI 组件库（30+ 组件）
- `framer-motion`: 11.18.2 - 动画库
- `next-themes`: 0.4.6 - 主题切换

### 表单处理

- `formik`: 2.4.9 - 表单管理
- `yup`: 1.7.1 - 表单验证

### 工具

- `bcryptjs`: 3.0.3 - 密码加密
- `clsx`: 2.1.1 - 类名工具

### 样式

- `tailwindcss`: 4.1.11 - Tailwind CSS
- `postcss`: 8.5.6 - CSS 处理

---

## 🚀 运行项目

### 开发环境

```bash
npm run dev        # 启动开发服务器（使用 Turbopack）
```

### 生产环境

```bash
npm run build      # 构建生产版本
npm start          # 启动生产服务器
```

### 代码检查

```bash
npm run lint       # 运行 ESLint 并自动修复
```

---

## ⚙️ 配置要点

### 1. 环境变量（需要配置）

创建 `.env.local` 文件：

```env
# Database Configuration
DB_USER=postgres
DB_HOST=localhost
DB_NAME=next_auth
DB_PASSWORD=your_password_here
DB_PORT=5432

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-change-in-production

# GitHub OAuth（可选）
GITHUB_ID=your-github-client-id
GITHUB_SECRET=your-github-client-secret
```

**注意**: 数据库配置现在支持环境变量，如果未设置环境变量，将使用默认值（开发环境）。

### 2. 数据库设置

1. 安装 PostgreSQL
2. 创建数据库: `CREATE DATABASE next_auth;`
3. 创建用户表（见上方 SQL）
4. 在 `.env.local` 中配置数据库连接信息（推荐）或使用 `config/db.ts` 中的默认值

### 3. TypeScript 路径别名

- `@/*` 映射到项目根目录
- 配置在 `tsconfig.json` 中

---

## 🔍 页面说明

### 公开页面

- `/` (`app/page.tsx`): 首页，显示 "首页"
- `/signin` (`app/signin/page.tsx`): 登录/注册页面
  - 支持登录和注册两种模式切换
  - 使用 Formik + Yup 进行表单验证
  - **密码强度验证**：注册时要求至少8位，包含字母和数字
  - 改进的 UI 设计，包含加载状态
  - 使用 Toast 组件显示错误和成功消息
  - 登录成功后自动跳转到 `/dashboard`
  - 注册使用独立的 `/api/register` API

### 受保护页面

- `/dashboard` (`app/dashboard/page.tsx`): 仪表板，显示 "测试DashboardPage"
  - 使用 `getServerSession` 获取服务器端 session
- `/home` (`app/home/page.tsx`): 首页，要求必须登录
  - 已修复 session 检查逻辑
  - 显示加载状态
  - 未登录时自动重定向到 `/signin`
  - 显示用户邮箱欢迎信息

---

## ✅ 已修复的问题

1. ✅ **数据库配置**: 已改为使用环境变量，支持通过 `.env` 文件配置
2. ✅ **错误处理**: 已替换 `alert()` 为自定义 Toast 组件，提供更好的用户体验
3. ✅ **导航栏功能**: 已实现完整的登录/退出功能，显示用户信息和下拉菜单
4. ✅ **Session 管理**: 已修复 `/home` 页面的 session 跳转逻辑

## ✅ 最新改进（第二轮）

1. ✅ **API 路由分离**: 已分离登录和注册 API
   - `/api/signin` - 仅处理登录
   - `/api/register` - 仅处理注册，包含完整的验证逻辑
2. ✅ **密码强度验证**: 已实现前后端双重验证
   - 前端：使用 Yup 验证（至少8位，包含字母和数字）
   - 后端：服务器端验证确保安全性
3. ✅ **表单验证改进**: 改进了验证规则和错误提示（中文化）

## 🐛 待改进项

1. **环境变量示例**: 需要创建 `.env.example` 文件（由于 .gitignore 限制，已取消）
2. **邮箱验证**: 未实现邮箱验证功能（发送验证邮件）
3. **Toast 组件**: 当前使用自定义组件，可考虑集成 HeroUI 的 Toast 系统
4. **密码重置**: 未实现忘记密码功能

---

## 📝 代码质量

### ESLint 配置

- 使用 Next.js 官方 ESLint 配置
- 包含 React、TypeScript、Prettier 插件
- 支持自动修复

### 代码风格

- 使用 TypeScript 严格模式
- 遵循 Next.js App Router 最佳实践
- 组件使用函数式组件和 Hooks

---

## 🎯 项目特点

1. **现代化技术栈**: Next.js 15 + TypeScript + App Router
2. **完整的认证系统**: NextAuth 集成，支持多种登录方式
3. **类型安全**: 完整的 TypeScript 类型定义
4. **美观的 UI**: HeroUI 组件库，支持主题切换
5. **数据库集成**: PostgreSQL 连接池管理
6. **密码安全**: bcrypt 加密存储
7. **路由保护**: 中间件级别的认证检查

---

## 📚 相关文档

- [Next.js 文档](https://nextjs.org/docs)
- [NextAuth.js 文档](https://next-auth.js.org/)
- [HeroUI 文档](https://heroui.com/)
- [PostgreSQL 文档](https://www.postgresql.org/docs/)

---

**最后更新**: 2024年
