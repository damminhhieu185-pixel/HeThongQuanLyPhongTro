import mongoose, { Schema, Document } from "mongoose";

export interface IMaGiamGia extends Document {
  code: string;
  moTa?: string;
  loaiGiam: "co_dinh" | "phan_tram";
  giaTri: number;
  giamToiDa?: number;
  donHieuLuc: number;
  ngayBatDau: Date;
  ngayKetThuc: Date;
  trangThai: boolean;
}

const MaGiamGiaSchema: Schema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    moTa: { type: String },
    loaiGiam: { type: String, enum: ["co_dinh", "phan_tram"], default: "co_dinh" },
    giaTri: { type: Number, required: true },
    giamToiDa: { type: Number },
    donHieuLuc: { type: Number, default: 0 },
    ngayBatDau: { type: Date, required: true },
    ngayKetThuc: { type: Date, required: true },
    trangThai: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.MaGiamGia || mongoose.model<IMaGiamGia>("MaGiamGia", MaGiamGiaSchema);