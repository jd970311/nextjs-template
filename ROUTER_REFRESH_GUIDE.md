# router.refresh() 使用指南

## 什么是 router.refresh()？

`router.refresh()` 是 Next.js App Router 提供的方法，用于**强制刷新当前路由的服务器组件**，重新执行服务器端代码并获取最新数据。

## 什么时候需要调用 router.refresh()？

### ✅ 需要调用的场景

#### 1. **服务器端状态改变后**（最常见）

当服务器端的状态发生变化，但客户端路由没有自动更新时：

```typescript
// 场景：登录/登出后
await signIn('credentials', { ... });
router.push('/dashboard');
router.refresh(); // ✅ 需要：确保获取最新的 session 数据

// 场景：登出后
await signOut();
router.refresh(); // ✅ 需要：清除缓存的 session 数据
```

#### 2. **服务器组件数据更新后**

当服务器端数据发生变化，但客户端还在使用缓存数据时：

```typescript
// 场景：创建/更新/删除数据后
await createPost(data);
router.refresh(); // ✅ 需要：刷新服务器组件以获取最新数据列表
```

#### 3. **需要清除 Next.js 路由缓存时**

当 Next.js 的路由缓存可能导致数据不一致时：

```typescript
// 场景：用户权限改变后
await updateUserRole(userId, newRole);
router.refresh(); // ✅ 需要：清除缓存，确保权限检查使用最新数据
```

#### 4. **服务器端 Cookie/Session 更新后**

当服务器端设置了新的 cookie 或 session，需要立即反映到页面时：

```typescript
// 场景：设置语言偏好
cookies().set('locale', 'zh-CN');
router.refresh(); // ✅ 需要：刷新以使用新的语言设置
```

### ❌ 不需要调用的场景

#### 1. **纯客户端状态更新**

如果只是客户端状态变化，不需要刷新：

```typescript
// ❌ 不需要
const [count, setCount] = useState(0);
setCount(count + 1);
router.refresh(); // 不需要：这是客户端状态
```

#### 2. **客户端组件使用 useSession hook**

如果使用 `useSession()` hook，它会自动更新：

```typescript
// ❌ 不需要
const { data: session } = useSession();
// useSession 会自动更新，无需手动 refresh
```

#### 3. **新路由跳转**

跳转到新路由时，新路由会自动重新执行：

```typescript
// ❌ 通常不需要
router.push('/new-page');
router.refresh(); // 新路由会自动重新执行，通常不需要
// 但如果有缓存问题，可能需要
```

## 实际应用示例

### 示例 1：登录后刷新

```typescript
// app/signin/page.tsx
const handleLogin = async () => {
  const result = await signIn('credentials', {
    email,
    password,
    redirect: false,
  });
  
  if (result?.ok) {
    router.push('/dashboard');
    router.refresh(); // ✅ 需要：确保 dashboard 获取最新 session
  }
};
```

### 示例 2：登出后刷新

```typescript
// components/nav/header.tsx
const handleLogout = async () => {
  await signOut({ redirect: false });
  router.push('/');
  router.refresh(); // ✅ 需要：清除缓存的 session 数据
};
```

### 示例 3：数据更新后刷新

```typescript
// app/posts/page.tsx
const handleCreatePost = async (data) => {
  await createPost(data);
  router.refresh(); // ✅ 需要：刷新服务器组件以显示新帖子
};
```

### 示例 4：不需要刷新的情况

```typescript
// app/counter/page.tsx (客户端组件)
'use client';

export default function Counter() {
  const [count, setCount] = useState(0);
  
  const increment = () => {
    setCount(count + 1);
    // ❌ 不需要 router.refresh()：这是客户端状态
  };
  
  return <button onClick={increment}>{count}</button>;
}
```

## 最佳实践

### 1. **在状态改变后立即刷新**

```typescript
// ✅ 好的做法
await updateData();
router.refresh(); // 立即刷新

// ❌ 不好的做法
await updateData();
// ... 其他操作
router.refresh(); // 延迟刷新可能导致数据不一致
```

### 2. **结合路由跳转使用**

```typescript
// ✅ 好的做法
await signIn(...);
router.push('/dashboard');
router.refresh(); // 确保新页面使用最新数据

// 或者使用 NextAuth 的自动 redirect
await signIn('credentials', {
  ...,
  redirect: true,
  callbackUrl: '/dashboard'
}); // NextAuth 会自动处理
```

### 3. **避免过度使用**

```typescript
// ❌ 过度使用
const handleClick = () => {
  router.refresh(); // 不必要的刷新
  router.refresh(); // 重复刷新
};

// ✅ 适度使用
const handleClick = async () => {
  await updateData();
  router.refresh(); // 只在必要时刷新一次
};
```

## 常见问题

### Q1: router.refresh() 会影响性能吗？

A: 会，因为它会重新执行服务器组件。只在必要时使用，避免过度调用。

### Q2: router.refresh() 会刷新整个页面吗？

A: 不会。它只刷新服务器组件，不会刷新客户端组件或重新加载整个页面。

### Q3: 什么时候 router.refresh() 是必须的？

A: 当服务器端状态改变（如 session、cookie、数据库数据），且客户端需要立即反映这些变化时。

### Q4: 可以用 window.location.reload() 替代吗？

A: 可以，但 `window.location.reload()` 会完全刷新页面（包括客户端状态），性能更差。`router.refresh()` 只刷新服务器组件，更高效。

## 总结

**调用 router.refresh() 的核心原则：**

1. ✅ **服务器端状态改变** → 需要刷新
2. ✅ **服务器组件数据更新** → 需要刷新
3. ✅ **需要清除缓存** → 需要刷新
4. ❌ **纯客户端状态** → 不需要刷新
5. ❌ **客户端 hook 自动更新** → 不需要刷新

记住：**只在服务器端数据/状态改变时使用 router.refresh()**。

