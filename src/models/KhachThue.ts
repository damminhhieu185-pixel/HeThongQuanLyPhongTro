import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IKhachThue extends Document {
  hoTen: string;
  soDienThoai: string;
  email?: string;
  cccd?: string;
  ngaySinh?: Date;
  gioiTinh?: 'nam' | 'nu' | 'khac';
  queQuan?: string;
  anhCCCD?: {
    matTruoc: string;
    matSau: string;
  };
  ngheNghiep?: string;
  matKhau?: string;
  trangThai: 'dangThue' | 'daTraPhong' | 'chuaThue';
  ngayTao: Date;
  ngayCapNhat: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const AnhCCCDSchema = new Schema(
  {
    matTruoc: {
      type: String,
      trim: true,
      default: '',
    },
    matSau: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: false }
);

const KhachThueSchema = new Schema<IKhachThue>(
  {
    hoTen: {
      type: String,
      required: [true, 'Họ tên là bắt buộc'],
      trim: true,
      maxlength: [100, 'Họ tên không được quá 100 ký tự'],
    },
    soDienThoai: {
      type: String,
      required: [true, 'Số điện thoại là bắt buộc'],
      unique: true,
      match: [/^[0-9]{10,11}$/, 'Số điện thoại không hợp lệ'],
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
        'Email không hợp lệ',
      ],
    },
    cccd: {
      type: String,
      trim: true,
      // Tính duy nhất của CCCD được khai báo ở schema.index bên dưới (chỉ áp dụng khi có CCCD)
      match: [/^[0-9]{12}$/, 'CCCD phải có 12 chữ số'],
    },
    ngaySinh: {
      type: Date,
    },
    gioiTinh: {
      type: String,
      enum: ['nam', 'nu', 'khac'],
    },
    queQuan: {
      type: String,
      trim: true,
      maxlength: [200, 'Quê quán không được quá 200 ký tự'],
    },
    anhCCCD: {
      type: AnhCCCDSchema,
      default: { matTruoc: '', matSau: '' },
    },
    ngheNghiep: {
      type: String,
      trim: true,
      maxlength: [100, 'Nghề nghiệp không được quá 100 ký tự'],
    },
    matKhau: {
      type: String,
      select: false,
      minlength: [6, 'Mật khẩu phải có ít nhất 6 ký tự'],
    },
    trangThai: {
      type: String,
      enum: ['dangThue', 'daTraPhong', 'chuaThue'],
      default: 'chuaThue',
    },
  },
  {
    timestamps: {
      createdAt: 'ngayTao',
      updatedAt: 'ngayCapNhat',
    },
  }
);

// Mã hóa mật khẩu trước khi lưu
KhachThueSchema.pre('save', async function (next) {
  if (!this.isModified('matKhau') || !this.matKhau) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.matKhau = await bcrypt.hash(this.matKhau, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// So sánh mật khẩu khi đăng nhập
KhachThueSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  try {
    if (!this.matKhau) return false;
    return await bcrypt.compare(candidatePassword, this.matKhau);
  } catch {
    return false;
  }
};

KhachThueSchema.index({
  hoTen: 'text',
  queQuan: 'text',
  ngheNghiep: 'text',
});

KhachThueSchema.index({ trangThai: 1 });

// CCCD chỉ phải duy nhất với khách CÓ nhập CCCD; nhiều khách chưa có CCCD vẫn đăng ký được.
// (Phải khớp với chỉ mục mà scripts/sua-index-cccd.js tạo trong database.)
KhachThueSchema.index(
  { cccd: 1 },
  {
    name: 'cccd_1',
    unique: true,
    partialFilterExpression: { cccd: { $type: 'string', $gt: '' } },
  }
);

export default mongoose.models.KhachThue ||
  mongoose.model<IKhachThue>('KhachThue', KhachThueSchema);