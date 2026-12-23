import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import KhachThue from '@/models/KhachThue';
import HopDong from '@/models/HopDong';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const email = request.nextUrl.searchParams.get('email')?.trim().toLowerCase() || '';

    if (!email) {
      return NextResponse.json({ success: true, data: [] });
    }

    const khachThue = await KhachThue.findOne({ email }).select('_id');
    if (!khachThue) {
      return NextResponse.json({ success: true, data: [] });
    }

    const hopDongs = await HopDong.find({
      $or: [{ nguoiDaiDien: khachThue._id }, { khachThueId: khachThue._id }],
    })
      .populate('phong', 'maPhong giaThue')
      .sort({ createdAt: -1 });

    const data = hopDongs.map((hd) => {
      const phongObj = hd.phong as { maPhong?: string; giaThue?: number } | null;
      return {
        id: hd.maHopDong,
        maPhong: phongObj?.maPhong || 'N/A',
        soTien: hd.giaThue || phongObj?.giaThue || 0,
        ngay: new Date(hd.ngayBatDau || hd.createdAt).toLocaleDateString('vi-VN'),
        phuongThuc: 'Chuyển khoản / Hợp đồng điện tử',
        trangThai: hd.trangThai === 'hoatDong' ? 'Thành công (Đã Ký HĐ)' : hd.trangThai,
      };
    });

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching lich-su:', error);
    return NextResponse.json({ success: false, data: [] }, { status: 500 });
  }
}
