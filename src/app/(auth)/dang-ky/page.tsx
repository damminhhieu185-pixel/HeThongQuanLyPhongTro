'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle2 } from 'lucide-react';

const registerSchema = z
  .object({
    ten: z
      .string()
      .trim()
      .min(2, 'Họ tên phải có ít nhất 2 ký tự'),
    email: z
      .string()
      .trim()
      .email('Email không hợp lệ'),
    soDienThoai: z
      .string()
      .trim()
      .regex(
        /^[0-9]{10,11}$/,
        'Số điện thoại phải có 10 hoặc 11 chữ số'
      ),
    matKhau: z
      .string()
      .min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
    xacNhanMatKhau: z.string(),
  })
  .refine((data) => data.matKhau === data.xacNhanMatKhau, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['xacNhanMatKhau'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ten: data.ten.trim(),
          email: data.email.trim().toLowerCase(),
          soDienThoai: data.soDienThoai.trim(),
          matKhau: data.matKhau,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || 'Đăng ký thất bại. Vui lòng thử lại.');
        return;
      }

      setSuccess(true);

      // Đăng ký thành công, chuyển về trang chủ
      setTimeout(() => {
        router.push('/');
      }, 1500);
    } catch (error) {
      console.error('Registration error:', error);
      setError('Không thể kết nối đến máy chủ. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Tạo tài khoản khách hàng
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Đăng ký để lưu phòng yêu thích và sử dụng dịch vụ thuê phòng.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Đăng ký tài khoản</CardTitle>
            <CardDescription>
              Điền thông tin bên dưới để bắt đầu sử dụng dịch vụ.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4"
              noValidate
            >
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>
                    Đăng ký thành công! Đang chuyển về trang chủ...
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="ten">Họ và tên</Label>
                <Input
                  id="ten"
                  placeholder="Nhập họ và tên"
                  autoComplete="name"
                  {...register('ten')}
                />
                {errors.ten && (
                  <p className="text-sm text-red-500">
                    {errors.ten.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="example@gmail.com"
                  autoComplete="email"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="soDienThoai">Số điện thoại</Label>
                <Input
                  id="soDienThoai"
                  type="tel"
                  placeholder="Nhập số điện thoại"
                  autoComplete="tel"
                  {...register('soDienThoai')}
                />
                {errors.soDienThoai && (
                  <p className="text-sm text-red-500">
                    {errors.soDienThoai.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="matKhau">Mật khẩu</Label>
                <div className="relative">
                  <Input
                    id="matKhau"
                    type="password"
                    placeholder="Tạo mật khẩu"
                    autoComplete="new-password"
                    {...register('matKhau')}
                  />
                </div>
                {errors.matKhau && (
                  <p className="text-sm text-red-500">
                    {errors.matKhau.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="xacNhanMatKhau">
                  Xác nhận mật khẩu
                </Label>
                <div className="relative">
                  <Input
                    id="xacNhanMatKhau"
                    type="password"
                    placeholder="Nhập lại mật khẩu"
                    autoComplete="new-password"
                    {...register('xacNhanMatKhau')}
                  />
                </div>
                {errors.xacNhanMatKhau && (
                  <p className="text-sm text-red-500">
                    {errors.xacNhanMatKhau.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || success}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang tạo tài khoản...
                  </>
                ) : (
                  'Đăng ký tài khoản'
                )}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-600">
              Đã có tài khoản?{' '}
              <Link
                href="/"
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Đăng nhập
              </Link>
            </div>

            <p className="mt-4 text-center text-xs text-gray-500">
              Tài khoản này dành cho khách hàng sử dụng dịch vụ thuê phòng.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}