import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import MaGiamGia from "@/models/MaGiamGia";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { code, giaPhong } = await req.json();

    if (!code) {
      return NextResponse.json({ success: false, message: "Vui lòng nhập mã giảm giá" }, { status: 400 });
    }

    const coupon = await MaGiamGia.findOne({
      code: code.toUpperCase().trim(),
      trangThai: true,
      ngayBatDau: { $lte: new Date() },
      ngayKetThuc: { $gte: new Date() },
    });

    if (!coupon) {
      return NextResponse.json({ success: false, message: "Mã giảm giá không hợp lệ hoặc đã hết hạn!" }, { status: 400 });
    }

    if (giaPhong < coupon.donHieuLuc) {
      return NextResponse.json(
        { success: false, message: `Mã chỉ áp dụng cho phòng có giá từ ${coupon.donHieuLuc.toLocaleString("vi-VN")} đ` },
        { status: 400 }
      );
    }

    let tienGiam = 0;
    if (coupon.loaiGiam === "co_dinh") {
      tienGiam = coupon.giaTri;
    } else {
      tienGiam = (giaPhong * coupon.giaTri) / 100;
      if (coupon.giamToiDa && tienGiam > coupon.giamToiDa) {
        tienGiam = coupon.giamToiDa;
      }
    }

    const giaSauGiam = Math.max(0, giaPhong - tienGiam);

    return NextResponse.json({
      success: true,
      code: coupon.code,
      tienGiam,
      giaSauGiam,
      message: `Áp dụng thành công! Giảm ${tienGiam.toLocaleString("vi-VN")} đ`,
    });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Lỗi hệ thống khi kiểm tra mã" }, { status: 500 });
  }
}