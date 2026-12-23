'use client';

import { useState } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Loader2, House, Search } from 'lucide-react';


const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  matKhau: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setError('');

    try {
      const result = await signIn('credentials', {
        email: data.email,
        matKhau: data.matKhau,
        redirect: false,
      });

      if (result?.error) {
        setError('Email hoặc mật khẩu không đúng');
      } else {
        // Khách hàng (đăng ký ở /dang-ky) vào trang xem phòng, nhân viên / quản trị vào dashboard
        const session = await getSession();
        if (session?.user?.role === 'khachHang') {
          window.location.href = '/khach-hang';
        } else {
          window.location.href = '/dashboard';
        }
      }
    } catch {
      setError('Đã xảy ra lỗi, vui lòng thử lại');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f5f5] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[1100px] min-h-[650px] bg-white rounded-[24px] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr]">

        {/* KHU VỰC ĐĂNG NHẬP */}
        <section className="flex items-center justify-center px-7 py-10 sm:px-12 lg:px-14">
          <div className="w-full max-w-[380px]">

            {/* LOGO */}
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="w-11 h-11 rounded-xl bg-[#57334f] flex items-center justify-center">
                <House className="w-6 h-6 text-white" />
              </div>

              <span className="text-2xl font-bold tracking-tight text-[#57334f]">
                Cho thuê Nhà Trọ và Chung Cư uy tín.
              </span>
            </div>

            {/* TIÊU ĐỀ */}
            <div className="text-center mb-7">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome to Group 2 - Specialized Project.
              </h1>

              <p className="text-sm text-gray-500">
                Vui lòng đăng nhập để sử dụng dịch vụ.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

              {/* THÔNG BÁO LỖI */}
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-medium text-gray-600 mb-2"
                >
                  Email
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="Nhập địa chỉ email"
                  autoComplete="email"
                  {...register('email')}
                  className={`w-full h-12 px-4 rounded-lg bg-gray-50 border outline-none text-sm text-gray-800 transition focus:bg-white focus:border-[#704467] ${
                    errors.email ? 'border-red-500' : 'border-gray-200'
                  }`}
                />

                {errors.email && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* MẬT KHẨU */}
              <div>
                <label
                  htmlFor="matKhau"
                  className="block text-xs font-medium text-gray-600 mb-2"
                >
                  Mật khẩu
                </label>

                <div className="relative">
                  <input
                    id="matKhau"
                    type="password"
                    placeholder="Nhập mật khẩu"
                    autoComplete="current-password"
                    {...register('matKhau')}
                    className={`w-full h-12 px-4 rounded-lg bg-gray-50 border outline-none text-sm text-gray-800 transition focus:bg-white focus:border-[#704467] ${
                      errors.matKhau ? 'border-red-500' : 'border-gray-200'
                    }`}
                  />
                </div>

                {errors.matKhau && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.matKhau.message}
                  </p>
                )}
              </div>

              {/* GHI NHỚ VÀ QUÊN MẬT KHẨU */}
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#57334f]"
                  />
                  Ghi nhớ tôi
                </label>

                <span className="text-gray-400">
                  Quên mật khẩu?
                </span>
              </div>

              {/* NÚT ĐĂNG NHẬP */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 rounded-lg bg-[#57334f] text-white text-sm font-semibold hover:bg-[#43263d] transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang đăng nhập...
                  </>
                ) : (
                  'Đăng nhập'
                )}
              </button>
            </form>

            {/* ĐĂNG KÝ */}
            <div className="mt-6 text-center text-sm text-gray-600">
              Chưa có tài khoản?{' '}
              <Link
                href="/dang-ky"
                className="font-semibold text-[#57334f] hover:underline"
              >
                Đăng ký ngay
              </Link>
            </div>

            {/* XEM PHÒNG KHÔNG CẦN ĐĂNG NHẬP */}
            <div className="mt-5 pt-5 border-t border-gray-100">
              <Link
                href="/xem-phong"
                className="w-full h-11 rounded-lg border border-[#57334f] text-[#57334f] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#57334f] hover:text-white transition"
              >
                <Search className="w-4 h-4" />
                Xem danh sách phòng trọ
              </Link>
            </div>

          </div>
        </section>

        {/* ẢNH MINH HỌA BÊN PHẢI */}
        <section className="hidden lg:block p-5">
          <div
            className="relative h-full min-h-[610px] rounded-[32px] overflow-hidden bg-cover bg-center"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(20,35,48,0.15), rgba(20,35,48,0.05)), url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85')",
            }}
          >
            <div className="absolute top-8 right-8 left-8 text-right">
              <p className="text-white text-sm font-semibold leading-relaxed drop-shadow-md">
                Cho thuê phòng trọ dễ dàng,
                <br />
                nhanh chóng và tiện lợi.
              </p>
            </div>

            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
          </div>
        </section>

      </div>
    </main>
  );
}