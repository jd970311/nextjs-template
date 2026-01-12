'use client';

import { useRouter } from 'next/navigation';
import { useSession, signIn } from 'next-auth/react';
import { Input } from '@heroui/input';
import { Button } from '@heroui/button';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useState, useEffect } from 'react';
import { Toast } from '@/components/Toast';

interface ToastState {
  message: string;
  type: 'success' | 'error' | 'info';
  show: boolean;
}

export default function LoginPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [formType, setFormType] = useState<'login' | 'register'>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<ToastState>({
    message: '',
    type: 'info',
    show: false,
  });

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .email('请输入有效的邮箱地址')
        .required('邮箱是必填项'),
      password: Yup.string().when([], {
        is: () => formType === 'register',
        then: (schema) =>
          schema
            .min(8, '密码至少需要8个字符')
            .matches(/^(?=.*[a-zA-Z])(?=.*[0-9])/, '密码必须包含字母和数字')
            .required('密码是必填项'),
        otherwise: (schema) => schema.required('密码是必填项'),
      }),
    }),
    onSubmit: (values) => {
      submitForm(values);
    },
  });
  const submitForm = async (values: any) => {
    setIsLoading(true);
    try {
      if (formType === 'login') {
        // 使用 NextAuth 的 signIn 方法进行登录
        const result = await signIn('credentials', {
          email: values.email,
          password: values.password,
          redirect: false,
        });

        if (result?.error) {
          // 根据错误类型显示不同的提示信息
          let errorMessage = '邮箱或密码错误';
          if (result.error === 'UserNotFound') {
            errorMessage = '该邮箱尚未注册，请先注册';
          } else if (result.error === 'InvalidPassword') {
            errorMessage = '密码错误，请重试';
          }
          setToast({
            message: errorMessage,
            type: 'error',
            show: true,
          });
        } else if (result?.ok) {
          // 登录成功，跳转到 dashboard
          //
          // 关于 router.refresh() 的说明：
          // 1. router.refresh() 刷新的是当前路由（signin 页面）的服务器组件
          // 2. 但实际上，NextAuth 的 session 存储在 cookie 中
          // 3. signIn() 成功后，cookie 已经更新
          // 4. router.push('/dashboard') 跳转到新路由时，dashboard 作为服务器组件会重新执行
          // 5. getServerSession() 会读取最新的 cookie，所以理论上不需要 refresh
          //
          // 但是，调用 router.refresh() 可以：
          // - 清除 Next.js 的路由缓存
          // - 确保所有相关的服务器组件都使用最新数据
          // - 避免可能的缓存问题
          //
          // 更准确的顺序应该是：先 refresh 再 push（刷新当前页面状态），或者直接 push（新路由会重新执行）
          // 方案1：先 push 再 refresh（当前方案）
          // router.refresh() 在 signin 页面调用，主要作用是清除 Next.js 的路由缓存
          // dashboard 作为新路由会重新执行服务器组件，getServerSession 会读取最新 cookie
          router.push('/dashboard');
          router.refresh();

          // 方案2：只 push（理论上也可以，因为新路由会重新执行）
          // router.push('/dashboard');
          // dashboard 作为新路由会重新执行，getServerSession 会读取最新 cookie
          // 但可能存在 Next.js 缓存问题，所以建议保留 refresh
        }
      } else {
        // 注册流程，使用新的注册 API
        const response = await fetch('/api/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: values.email,
            password: values.password,
          }),
        });

        const data = await response.json();

        if (data.success) {
          setToast({
            message: '注册成功！请登录',
            type: 'success',
            show: true,
          });
          setFormType('login');
          formik.resetForm();
        } else {
          setToast({
            message: data.message || '发生错误',
            type: 'error',
            show: true,
          });
        }
      }
    } catch (error) {
      console.error('Form submission error:', error);
      setToast({
        message: error instanceof Error ? error.message : '发生错误，请重试',
        type: 'error',
        show: true,
      });
    } finally {
      setIsLoading(false);
    }
  };
  const handleFormType = () => {
    setFormType(formType === 'login' ? 'register' : 'login');
  };

  useEffect(() => {
    if (status === 'authenticated' && session) {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  return (
    <>
      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ ...toast, show: false })}
        />
      )}
      <div className="flex flex-col items-center justify-center h-[calc(100vh-66px)] gap-6 px-4">
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-3xl font-bold">
            {formType === 'login' ? '登录' : '注册'}
          </h1>
          <p className="text-sm text-gray-500">
            {formType === 'login'
              ? '欢迎回来，请登录您的账户'
              : '创建新账户以开始使用'}
          </p>
        </div>
        <form
          onSubmit={formik.handleSubmit}
          className="flex flex-col gap-4 w-full max-w-md"
        >
          <Input
            name="email"
            type="email"
            label="邮箱"
            placeholder="请输入您的邮箱"
            variant="bordered"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            errorMessage={formik.errors.email}
            isInvalid={!!formik.errors.email}
            isDisabled={isLoading}
          />
          <Input
            name="password"
            type="password"
            label="密码"
            placeholder="请输入您的密码"
            variant="bordered"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            errorMessage={formik.errors.password}
            isInvalid={!!formik.errors.password}
            isDisabled={isLoading}
          />
          <div className="mt-4 flex gap-3 justify-center">
            <Button
              type="submit"
              color="primary"
              isLoading={isLoading}
              className="flex-1"
            >
              {formType === 'login' ? '登录' : '注册'}
            </Button>
            <Button
              type="button"
              variant="light"
              onClick={handleFormType}
              isDisabled={isLoading}
            >
              {formType === 'login' ? '切换到注册' : '切换到登录'}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
