import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import YeuCauDatLich from "@/models/YeuCauDatLich";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Bạn cần đăng nhập để thực hiện" }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();

    const booking = await YeuCauDatLich.create({
      ...body,
      khachHangId: (session.user as any).id,
    });

    return NextResponse.json({
      success: true,
      data: booking,
      message: "Gửi yêu cầu đặt lịch xem phòng thành công!",
    });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Không thể tạo yêu cầu đặt lịch" }, { status: 500 });
  }
}