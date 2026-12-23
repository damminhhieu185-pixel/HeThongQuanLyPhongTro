import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { NextAuthOptions } from 'next-auth';
import dbConnect from './mongodb';
import NguoiDung from '@/models/NguoiDung';
import KhachThue from '@/models/KhachThue';
import { compare } from 'bcryptjs';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        matKhau: { label: 'Mật khẩu', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.matKhau) {
          return null;
        }

        try {
          await dbConnect();

          const email = credentials.email.toLowerCase();

          // 1. Tài khoản quản trị / nhân viên
          const user = await NguoiDung.findOne({
            email,
            trangThai: 'hoatDong'
          }).select('+matKhau');

          if (user) {
            const isPasswordValid = await user.comparePassword(credentials.matKhau);

            if (!isPasswordValid) {
              return null;
            }

            return {
              id: user._id.toString(),
              email: user.email,
              name: user.ten,
              role: user.vaiTro, // ví dụ: 'admin', 'nhanVien'
              phone: user.soDienThoai,
              avatar: user.anhDaiDien,
            };
          }

          // 2. Tài khoản khách hàng (đăng ký ở trang /dang-ky)
          const khach = await KhachThue.findOne({ email }).select('+matKhau');

          if (!khach) {
            return null;
          }

          const isKhachPasswordValid = await khach.comparePassword(credentials.matKhau);

          if (!isKhachPasswordValid) {
            return null;
          }

          return {
            id: khach._id.toString(),
            email: khach.email,
            name: khach.hoTen,
            role: 'khachHang',
            phone: khach.soDienThoai,
            avatar: '',
          };
        } catch (error) {
          console.error('Auth error:', error);
          return null;
        }
      }
    })
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.phone = user.phone;
        token.avatar = user.avatar;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!;
        session.user.role = token.role as string;
        session.user.phone = token.phone as string;
        session.user.avatar = token.avatar as string;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Nếu là trang đăng nhập hoặc trang chủ, cho phép chuyển hướng linh hoạt
      if (url.startsWith(baseUrl)) {
        return url;
      }
      // Mặc định sau khi đăng nhập thành công từ form login, điều hướng thẳng về /khach-hang cho user
      return `${baseUrl}/khach-hang`;
    }
  },
  pages: {
    signIn: '/dang-nhap',
    error: '/dang-nhap',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };