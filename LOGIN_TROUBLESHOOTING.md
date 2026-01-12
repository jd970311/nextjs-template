# 登录 401 错误故障排除指南

## 错误信息

```
http://localhost:3000/api/auth/callback/credentials 401 (Unauthorized)
```

## 可能的原因和解决方案

### 1. 缺少 NEXTAUTH_SECRET 环境变量 ⚠️（最常见）

**问题**：NextAuth 需要 `NEXTAUTH_SECRET` 来加密 JWT token。

**解决方案**：

1. 创建或编辑 `.env.local` 文件（在项目根目录）
2. 添加以下内容：

```env
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000
```

**生成安全的 secret**：

```bash
# 使用 openssl 生成随机字符串
openssl rand -base64 32

# 或者使用 Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 2. 数据库连接问题

**检查步骤**：

1. 确认 PostgreSQL 服务正在运行
2. 检查数据库配置（`config/db.ts` 或环境变量）
3. 确认数据库 `next_auth` 存在
4. 确认 `users` 表存在

**测试数据库连接**：

```sql
-- 连接到数据库
psql -U postgres -d next_auth

-- 检查表是否存在
\dt

-- 检查用户数据
SELECT * FROM users;
```

### 3. 用户不存在或密码错误

**检查步骤**：

1. 确认用户已注册
2. 检查控制台日志（已添加详细日志）
3. 确认密码是否正确

**查看日志**：
登录时查看服务器控制台，会显示：

- `[NextAuth] Database connected, querying user: xxx`
- `[NextAuth] User not found: xxx` （如果用户不存在）
- `[NextAuth] Invalid password for user: xxx` （如果密码错误）
- `[NextAuth] Authentication successful for user: xxx` （如果成功）

### 4. 数据库表结构问题

**确认表结构**：

```sql
-- 检查表结构
\d users

-- 应该有以下字段：
-- id (SERIAL PRIMARY KEY)
-- email (VARCHAR, UNIQUE, NOT NULL)
-- password (VARCHAR, NOT NULL) - 存储 bcrypt 哈希
```

**如果表不存在，创建表**：

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 5. 密码哈希问题

**问题**：如果用户是用旧方式注册的，密码可能没有正确哈希。

**检查**：

```sql
-- 查看密码字段（应该是 bcrypt 哈希，以 $2a$ 或 $2b$ 开头）
SELECT email, LEFT(password, 10) as password_prefix FROM users;
```

**修复**：重新注册用户，确保使用 `/api/register` 端点（会自动哈希密码）。

### 6. 环境变量未加载

**问题**：`.env.local` 文件存在但未生效。

**解决方案**：

1. 确认文件名为 `.env.local`（不是 `.env`）
2. 重启开发服务器：

```bash
# 停止服务器 (Ctrl+C)
# 重新启动
npm run dev
```

### 7. NextAuth 配置问题

**检查**：

- 确认 `app/api/auth/[...nextauth]/route.ts` 存在
- 确认 `app/api/auth/[...nextauth]/options.ts` 配置正确
- 确认 `secret` 已设置

## 调试步骤

### 步骤 1：检查环境变量

```bash
# 在项目根目录创建 .env.local
cat .env.local
# 应该包含：
# NEXTAUTH_SECRET=xxx
# NEXTAUTH_URL=http://localhost:3000
```

### 步骤 2：检查数据库

```bash
# 测试数据库连接
psql -U postgres -d next_auth -c "SELECT COUNT(*) FROM users;"
```

### 步骤 3：查看服务器日志

启动开发服务器后，尝试登录，查看控制台输出：

- 数据库连接日志
- 用户查询日志
- 密码验证日志
- 错误信息

### 步骤 4：测试注册

如果登录失败，先测试注册功能：

1. 访问 `/signin` 页面
2. 切换到注册模式
3. 注册新用户
4. 使用新注册的用户登录

### 步骤 5：检查浏览器控制台

打开浏览器开发者工具（F12），查看：

- Network 标签：查看 `/api/auth/callback/credentials` 请求的响应
- Console 标签：查看前端错误信息

## 快速检查清单

- [ ] `.env.local` 文件存在且包含 `NEXTAUTH_SECRET`
- [ ] PostgreSQL 服务正在运行
- [ ] 数据库 `next_auth` 存在
- [ ] `users` 表存在且有正确的结构
- [ ] 至少有一个用户已注册
- [ ] 用户密码是 bcrypt 哈希格式
- [ ] 开发服务器已重启（加载新的环境变量）
- [ ] 检查服务器控制台的日志输出

## 常见错误信息

### "Missing credentials"

- 原因：前端未传递 email 或 password
- 解决：检查登录表单提交的数据

### "User not found"

- 原因：数据库中不存在该邮箱的用户
- 解决：先注册用户，或检查邮箱拼写

### "Invalid password"

- 原因：密码不匹配
- 解决：确认密码正确，或重置密码

### "Database connection failed"

- 原因：无法连接到数据库
- 解决：检查数据库服务、连接配置

## 测试用户

如果一切配置正确，可以手动创建一个测试用户：

```sql
-- 注意：密码需要是 bcrypt 哈希
-- 可以使用 Node.js 生成：
-- node -e "const bcrypt=require('bcryptjs');bcrypt.hash('test123',10).then(h=>console.log(h))"

INSERT INTO users (email, password)
VALUES ('test@example.com', '$2a$10$...'); -- 替换为实际的 bcrypt 哈希
```

## 获取帮助

如果问题仍然存在：

1. 查看服务器控制台的完整错误日志
2. 查看浏览器 Network 标签的请求/响应详情
3. 确认所有环境变量都已正确设置
4. 检查数据库连接和表结构
