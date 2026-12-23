import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import KhachThue from '@/models/KhachThue';
import NguoiDung from '@/models/NguoiDung';
import { z } from 'zod';

const registerSchema = z.object({
  ten: z.string().trim().min(2, 'Họ tên phải có ít nhất 2 ký tự').max(100),
  email: z.string().trim().email('Email không hợp lệ').transform((v) => v.toLowerCase()),
  soDienThoai: z.string().trim().regex(/^[0-9]{10,11}$/, 'Số điện thoại phải có 10 hoặc 11 chữ số'),
  matKhau: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);

    await dbConnect();

    // Kiểm tra email khách thuê
    const emailKhachThue = await KhachThue.findOne({
      email: data.email,
    }).lean();

    if (emailKhachThue) {
      return NextResponse.json(
        { success: false, message: 'Email này đã được đăng ký.' },
        { status: 409 }
      );
    }

    // Kiểm tra số điện thoại khách thuê
    const phoneKhachThue = await KhachThue.findOne({
      soDienThoai: data.soDienThoai,
    }).lean();

    if (phoneKhachThue) {
      return NextResponse.json(
        { success: false, message: 'Số điện thoại này đã được đăng ký.' },
        { status: 409 }
      );
    }

    // Kiểm tra email tài khoản nhân sự
    const emailNguoiDung = await NguoiDung.findOne({
      email: data.email,
    }).lean();

    if (emailNguoiDung) {
      return NextResponse.json(
        { success: false, message: 'Email này đã được sử dụng cho tài khoản quản trị hoặc nhân viên.' },
        { status: 409 }
      );
    }

    // Kiểm tra số điện thoại tài khoản nhân sự
    const phoneNguoiDung = await NguoiDung.findOne({
      soDienThoai: data.soDienThoai,
    }).lean();

    if (phoneNguoiDung) {
      return NextResponse.json(
        { success: false, message: 'Số điện thoại này đã được sử dụng cho tài khoản quản trị hoặc nhân viên.' },
        { status: 409 }
      );
    }

    // Tạo tài khoản khách thuê
    const newKhachThue = new KhachThue({
      hoTen: data.ten,
      email: data.email,
      soDienThoai: data.soDienThoai,
      matKhau: data.matKhau,
      trangThai: 'chuaThue',
    });

    await newKhachThue.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Đăng ký tài khoản khách hàng thành công.',
      },
      { status: 201 }
    );
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: error.issues[0].message },
        { status: 400 }
      );
    }

    // Hiển thị đúng trường gây lỗi unique index
    if (error?.code === 11000) {
      const field = Object.keys(error.keyPattern || error.keyValue || {})[0];

      const messages: Record<string, string> = {
        email: 'Email này đã được đăng ký.',
        soDienThoai: 'Số điện thoại này đã được đăng ký.',
        cccd: 'CCCD đã tồn tại trong hệ thống.',
      };

      return NextResponse.json(
        {
          success: false,
          message: messages[field] || `Dữ liệu bị trùng tại trường: ${field || 'không xác định'}.`,
        },
        { status: 409 }
      );
    }

    console.error('Customer registration error:', error);

    return NextResponse.json(
      { success: false, message: 'Không thể tạo tài khoản lúc này. Vui lòng thử lại.' },
      { status: 500 }
    );
  }
}