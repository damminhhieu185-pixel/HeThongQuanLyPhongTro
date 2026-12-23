import mongoose, { Schema, Document } from "mongoose";

export interface IYeuCauDatLich extends Document {
  phongId: mongoose.Types.ObjectId;
  khachHangId: mongoose.Types.ObjectId;
  hoTen: string;
  soDienThoai: string;
  email?: string;
  ngayXem: Date;
  gioXem: string;
  maGiamGia?: string;
  tienGiam?: number;
  ghiChu?: string;
  trangThai: "cho_xac_nhan" | "da_xac_nhan" | "da_huy";
}

const YeuCauDatLichSchema: Schema = new Schema(
  {
    phongId: { type: Schema.Types.ObjectId, ref: "Phong", required: true },
    khachHangId: { type: Schema.Types.ObjectId, ref: "NguoiDung", required: true },
    hoTen: { type: String, required: true },
    soDienThoai: { type: String, required: true },
    email: { type: String },
    ngayXem: { type: Date, required: true },
    gioXem: { type: String, required: true },
    maGiamGia: { type: String },
    tienGiam: { type: Number, default: 0 },
    ghiChu: { type: String },
    trangThai: { type: String, enum: ["cho_xac_nhan", "da_xac_nhan", "da_huy"], default: "cho_xac_nhan" },
  },
  { timestamps: true }
);

export default mongoose.models.YeuCauDatLich || mongoose.model<IYeuCauDatLich>("YeuCauDatLich", YeuCauDatLichSchema);