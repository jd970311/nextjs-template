'use client';
import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenuToggle,
  NavbarMenu,
  NavbarMenuItem,
} from '@heroui/navbar';
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownSection,
  DropdownItem,
} from '@heroui/dropdown';
import { Button } from '@heroui/button';
import { Avatar } from '@heroui/avatar';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export const AcmeLogo = () => {
  return (
    <svg fill="none" height="36" viewBox="0 0 32 32" width="36">
      <path
        clipRule="evenodd"
        d="M17.6482 10.1305L15.8785 7.02583L7.02979 22.5499H10.5278L17.6482 10.1305ZM19.8798 14.0457L18.11 17.1983L19.394 19.4511H16.8453L15.1056 22.5499H24.7272L19.8798 14.0457Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
};

export const NavComponents = () => {
  const { data: session, status } = useSession();
  const router = useRouter();

  const handleLogin = () => {
    router.push('/signin');
  };

  const handleLogout = async () => {
    // NextAuth 的 signOut 函数说明：
    // 1. signOut() - 自动清除 session 并重定向到配置的登录页 (/signin)
    // 2. signOut({ redirect: false }) - 只清除 session，不自动跳转，需要手动处理
    // 3. signOut({ callbackUrl: '/path' }) - 清除 session 并重定向到指定路径

    // 当前使用方案1：自动跳转到登录页（最简单）
    await signOut();

    // 如果需要跳转到首页，使用方案2：
    // await signOut({ redirect: false });
    // router.push('/');
    // router.refresh();
  };

  return (
    <Navbar className="bg-black border-1 border-slate-200">
      {/* Logo */}
      <NavbarBrand as={Link} href="/">
        <AcmeLogo />
        <p className="font-bold text-inherit">EVENT MANAGEMENT</p>
      </NavbarBrand>
      {/* 导航栏组件 */}
      <NavbarContent justify="end">
        {status === 'loading' ? (
          <Button isLoading variant="flat">
            Loading
          </Button>
        ) : session ? (
          <Dropdown>
            <DropdownTrigger>
              <Button variant="light" className="flex items-center gap-2">
                <Avatar
                  size="sm"
                  name={session.user?.email || 'User'}
                  src={session.user?.image || undefined}
                />
                <span className="hidden sm:block">
                  {session.user?.email || 'User'}
                </span>
              </Button>
            </DropdownTrigger>
            <DropdownMenu aria-label="User menu">
              <DropdownSection showDivider title="管理">
                <DropdownItem key="profile" as={Link} href="/dashboard">
                  仪表板
                </DropdownItem>
                <DropdownItem key="venueList" as={Link} href="/venueList">
                  场馆列表
                </DropdownItem>
                <DropdownItem key="settings" as={Link} href="/home">
                  首页
                </DropdownItem>
                <DropdownItem key="venue" as={Link} href="/dashboard/venue">
                  添加场馆
                </DropdownItem>
              </DropdownSection>
              <DropdownItem key="logout" color="danger" onClick={handleLogout}>
                退出登录
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        ) : (
          <Button variant="bordered" onClick={handleLogin}>
            登录
          </Button>
        )}
      </NavbarContent>
    </Navbar>
  );
};
