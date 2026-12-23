import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Phong from '@/models/Phong';
import KhachThue from '@/models/KhachThue';
import HopDong from '@/models/HopDong';
import ThanhToan from '@/models/ThanhToan';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();
    const { phongId, maPhong, hoTen, soDienThoai, email } = body;

    if (!phongId && !maPhong) {
      return NextResponse.json(
        { success: false, message: 'Thiếu thông tin phòng' },
        { status: 400 }
      );
    }

    const phong = phongId
      ? await Phong.findById(phongId)
      : await Phong.findOne({ maPhong });

    if (!phong) {
      return NextResponse.json(
        { success: false, message: 'Không tìm thấy phòng' },
        { status: 404 }
      );
    }

    if (phong.trangThai === 'daThue') {
      return NextResponse.json(
        { success: false, message: 'Phòng này đã có người thuê, không thể thuê lại!' },
        { status: 400 }
      );
    }

    // Cập nhật trạng thái phòng sang đã thuê
    await Phong.findByIdAndUpdate(phong._id, { trangThai: 'daThue' });

    // Tìm hoặc tạo khách thuê mới với trạng thái đang thuê
    const normalizedEmail = email ? String(email).trim().toLowerCase() : '';
    const normalizedPhone = soDienThoai ? String(soDienThoai).trim() : '';
    const normalizedName = hoTen ? String(hoTen).trim() : 'Khách thuê';

    let khachThue = null;
    if (normalizedEmail) {
      khachThue = await KhachThue.findOne({ email: normalizedEmail });
    }
    if (!khachThue && normalizedPhone) {
      khachThue = await KhachThue.findOne({ soDienThoai: normalizedPhone });
    }

    if (khachThue) {
      await KhachThue.findByIdAndUpdate(khachThue._id, {
        hoTen: normalizedName || khachThue.hoTen,
        ...(normalizedPhone ? { soDienThoai: normalizedPhone } : {}),
        ...(normalizedEmail ? { email: normalizedEmail } : {}),
        trangThai: 'dangThue',
        ...(khachThue.matKhau ? {} : { matKhau: '123456' }),
      });
    } else {
      khachThue = await KhachThue.create({
        hoTen: normalizedName,
        soDienThoai: normalizedPhone || `09${Date.now().toString().slice(-8)}`,
        ...(normalizedEmail ? { email: normalizedEmail } : {}),
        gioiTinh: 'nam',
        matKhau: '123456',
        trangThai: 'dangThue',
      });
    }

    // Tạo hợp đồng đang hoạt động để liên kết phòng và khách thuê
    const existingHopDong = await HopDong.findOne({
      phong: phong._id,
      trangThai: 'hoatDong',
    });

    if (!existingHopDong) {
      const now = new Date();
      const nextYear = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
      await HopDong.create({
        maHopDong: `HD${Date.now().toString().slice(-6)}`,
        phong: phong._id,
        khachThueId: [khachThue._id],
        nguoiDaiDien: khachThue._id,
        ngayBatDau: now,
        ngayKetThuc: nextYear,
        giaThue: phong.giaThue || 0,
        tienCoc: phong.tienCoc || phong.giaThue || 0,
        chuKyThanhToan: 'thang',
        ngayThanhToan: 5,
        dieuKhoan: 'Hợp đồng thuê phòng điện tử',
        giaDien: 3500,
        giaNuoc: 20000,
        chiSoDienBanDau: 0,
        chiSoNuocBanDau: 0,
        trangThai: 'hoatDong',
      });
    }

    // Ghi nhận thanh toán để hiển thị doanh thu trên Dashboard
    if (phong.giaThue && phong.giaThue > 0) {
      try {
        await ThanhToan.collection.insertOne({
          soTien: phong.giaThue,
          phuongThuc: 'chuyenKhoan',
          ngayThanhToan: new Date(),
          ghiChu: `Thanh toán ký hợp đồng phòng ${phong.maPhong} - ${normalizedName}`,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      } catch (e) {
        console.error('Lỗi ghi nhận thanh toán:', e);
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        phongId: phong._id,
        maPhong: phong.maPhong,
        khachThueId: khachThue._id,
      },
    });
  } catch (error) {
    console.error('Error in ky-hop-dong:', error);
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Lỗi máy chủ khi lưu hợp đồng' },
      { status: 500 }
    );
  }
}
