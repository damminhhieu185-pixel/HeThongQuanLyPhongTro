#!/usr/bin/env node
/**
 * THÊM TÒA NHÀ + PHÒNG HÀNG LOẠT CHO 5 THÀNH PHỐ (kèm địa chỉ & ảnh phòng, dữ liệu đọc từ du-lieu-phong.json)
 * ---------------------------------------------------------------
 * Chạy ở thư mục gốc project (nơi có package.json):
 *
 *   node scripts/them-phong-nhieu-thanh-pho.js --thu   -> chỉ xem trước, KHÔNG ghi gì vào database
 *   node scripts/them-phong-nhieu-thanh-pho.js         -> thêm thật
 *   thêm  --xoa-phong-cu      để xóa hẳn các phòng cũ của tòa Vinhomes Smart City (chỉ phòng đang Trống)
 *   thêm  --lam-moi-phong-cu  để đổi ngẫu nhiên thông số các phòng cũ (101, 102... đang giống nhau)
 *
 * - Tòa nhà đã có (trùng tên) thì dùng lại, phòng đã có (trùng mã) thì bỏ qua -> chạy lại nhiều lần vẫn an toàn.
 * - Sau khi thêm, script cũng gắn ảnh cho MỌI phòng đang chưa có ảnh (kể cả 39 phòng đã thêm lúc trước).
 * - Mã phòng = mã tòa + số tầng + số thứ tự, ví dụ SGA101, HNB305, DNA502.
 */

const fs = require('fs');
const path = require('path');

// =====================================================================
//  CẤU HÌNH
// =====================================================================

// Ảnh phòng: để trống thì dùng ảnh minh họa từ picsum.photos (ổn định theo mã phòng).
// Muốn ảnh phòng thật: dán danh sách link ảnh (Cloudinary, Unsplash, ảnh trong /public...) vào đây,
// script sẽ xoay vòng chọn 3 ảnh cho mỗi phòng.
const ANH_MAU = [
  // 'https://res.cloudinary.com/xxx/image/upload/phong-1.jpg',
];

// CÁCH DỄ NHẤT: bỏ ảnh phòng thật (jpg/jpeg/png/webp) vào thư mục  public/anh-phong/  của project.
// Script tự đọc thư mục này và gắn ảnh cho từng phòng (đường dẫn dạng /anh-phong/ten-anh.jpg).
// Càng nhiều ảnh thì các phòng càng ít bị trùng ảnh nhau.
function docAnhTuThuMuc() {
  const thuMuc = path.join(__dirname, '..', 'public', 'anh-phong');
  if (!fs.existsSync(thuMuc)) return [];
  return fs.readdirSync(thuMuc).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort().map((f) => '/anh-phong/' + encodeURIComponent(f));
}
const ANH_TU_THU_MUC = docAnhTuThuMuc();
const DANH_SACH_ANH = ANH_MAU.length ? ANH_MAU : ANH_TU_THU_MUC;
const CO_ANH_THAT = DANH_SACH_ANH.length > 0;
const SO_ANH_MOI_PHONG = 3;

// Ảnh minh họa picsum.photos là ảnh phong cảnh NGẪU NHIÊN (biển, núi...), không phải ảnh phòng.
// Để false: phòng nào chưa có ảnh thật thì để trống (trang hiện biểu tượng ngôi nhà), và script sẽ XÓA
// các ảnh picsum đã gắn trước đó. Đổi thành true nếu vẫn muốn ảnh giả cho đẹp khi demo.
const DUNG_ANH_MINH_HOA = false;

// Chạy kèm  --lam-moi-phong-cu  để đổi ngẫu nhiên diện tích, giá, tiện nghi... của các phòng cũ
// (những phòng KHÔNG nằm trong du-lieu-phong.json, ví dụ 40 phòng Vinhomes). Chỉ đụng phòng đang "Trống".
const LAM_MOI_PHONG_CU = process.argv.includes('--lam-moi-phong-cu');

// Chạy kèm  --xoa-phong-cu  để XÓA HẲN các phòng cũ của tòa dưới đây (không xóa chính tòa nhà).
// Chỉ xóa phòng đang "Trống"; phòng đã đặt / đang thuê / bảo trì được giữ lại và báo ra màn hình.
const XOA_PHONG_CU = process.argv.includes('--xoa-phong-cu');
const TEN_TOA_CU = 'Vinhomes Smart City';

const TIEN_NGHI_CO_BAN = ['wifi', 'nonglanh', 'giuong', 'tuquanao'];

// Dữ liệu 200 phòng (diện tích, giá, tiền cọc, tiện nghi, mô tả... đều khác nhau từng phòng)
// nằm trong file du-lieu-phong.json cùng thư mục. Muốn chỉnh phòng nào thì sửa file đó (hoặc file CSV rồi báo mình).
const DU_LIEU = JSON.parse(fs.readFileSync(path.join(__dirname, 'du-lieu-phong.json'), 'utf8'));
const TOA_NHA = DU_LIEU.toaNha;
const PHONG_THEO_TOA = {};
for (const p of DU_LIEU.phong) (PHONG_THEO_TOA[p.toaNha] = PHONG_THEO_TOA[p.toaNha] || []).push(p);
const STT_PHONG = new Map(DU_LIEU.phong.map((p, i) => [p.maPhong, i]));

// =====================================================================

function napEnv() {
  const goc = path.join(__dirname, '..');
  for (const ten of ['.env.local', '.env']) {
    const file = path.join(goc, ten);
    if (!fs.existsSync(file)) continue;
    const noiDung = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
    for (const dong of noiDung.split(/\r?\n/)) {
      const m = dong.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m || dong.trim().startsWith('#')) continue;
      let giaTri = m[2];
      if (/^".*"$/.test(giaTri) || /^'.*'$/.test(giaTri)) giaTri = giaTri.slice(1, -1);
      if (process.env[m[1]] === undefined) process.env[m[1]] = giaTri;
    }
  }
}

const tien = (n) => Number(n).toLocaleString('vi-VN') + 'đ';
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const diaChiDayDu = (b) => `${b.soNha} ${b.duong}, ${b.khuVuc}, ${b.thanhPho}`;

function moTaToaNha(b) {
  return `Tòa nhà ${b.ten} tại ${diaChiDayDu(b)}. ${b.soTang} tầng, ${b.soPhong} phòng, an ninh 24/7, chỗ để xe rộng rãi.`;
}

// ---------- Ảnh phòng ----------
function taoAnhPhong(maPhong, soAnh = SO_ANH_MOI_PHONG) {
  if (CO_ANH_THAT) {
    // Phòng thứ N trong danh sách 200 phòng lấy ảnh thứ N làm ảnh chính (mỗi phòng một ảnh chính riêng),
    // 2 ảnh phụ lấy tiếp theo sau. Phòng không có trong danh sách thì chọn theo mã phòng.
    let h = STT_PHONG.has(maPhong) ? STT_PHONG.get(maPhong) : -1;
    if (h < 0) { h = 0; for (const c of maPhong) h = (h * 31 + c.charCodeAt(0)) >>> 0; }
    return Array.from({ length: Math.min(soAnh, DANH_SACH_ANH.length) }, (_, i) => DANH_SACH_ANH[(h + i) % DANH_SACH_ANH.length]);
  }
  if (!DUNG_ANH_MINH_HOA) return [];
  return Array.from({ length: soAnh }, (_, i) => `https://picsum.photos/seed/${maPhong}-${i + 1}/800/600`);
}

// ---------- Lấy danh sách phòng của 1 tòa từ file dữ liệu ----------
function taoDanhSachPhong(b, idToaNha) {
  return (PHONG_THEO_TOA[b.ma] || []).map((p) => ({
    maPhong: p.maPhong,
    toaNha: idToaNha,
    tang: p.tang,
    dienTich: p.dienTich,
    giaThue: p.giaThue,
    tienCoc: p.tienCoc,
    moTa: p.moTa,
    anhPhong: taoAnhPhong(p.maPhong),
    tienNghi: p.tienNghi,
    trangThai: 'trong',
    soNguoiToiDa: p.soNguoiToiDa,
  }));
}

// ---------- Dựng document tòa nhà dựa trên 1 tòa nhà mẫu đã có trong DB ----------
// Vì không biết chính xác model ToaNha có những trường nào, ta copy cấu trúc từ tòa nhà mẫu
// rồi thay phần tên / địa chỉ. Nhờ vậy các trường bắt buộc khác (chủ nhà, ...) vẫn được giữ.
function dungToaNha(mau, b) {
  const out = {};
  const dayDu = diaChiDayDu(b);
  let coTruongDiaChi = false;
  const NGAY = ['createdat', 'updatedat', 'ngaytao', 'ngaycapnhat'];

  for (const k of Object.keys(mau || {})) {
    if (k === '_id' || k === '__v') continue;
    const kn = k.toLowerCase();
    const v = mau[k];

    if (NGAY.includes(kn)) out[k] = new Date();
    else if (kn === 'tentoanha') out[k] = b.ten;
    else if (kn === 'ma' || kn === 'matoanha') out[k] = b.ma;
    else if (kn === 'diachi' || kn === 'address') {
      coTruongDiaChi = true;
      if (v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date)) {
        const o = { ...v };
        for (const sk of Object.keys(o)) {
          const s = sk.toLowerCase();
          if (['thanhpho', 'tinh', 'tinhthanhpho', 'city'].includes(s)) o[sk] = b.thanhPho;
          else if (['quan', 'huyen', 'quanhuyen', 'phuong', 'xa', 'phuongxa', 'khuvuc', 'district', 'ward'].includes(s)) o[sk] = b.khuVuc;
          else if (['duong', 'tenduong', 'street'].includes(s)) o[sk] = b.duong;
          else if (s === 'sonha') o[sk] = b.soNha;
          else if (['diachichitiet', 'chitiet', 'diachidayDu'.toLowerCase()].includes(s)) o[sk] = dayDu;
        }
        out[k] = o;
      } else {
        out[k] = dayDu;
      }
    } else if (['thanhpho', 'tinh', 'tinhthanhpho', 'city'].includes(kn)) { coTruongDiaChi = true; out[k] = b.thanhPho; }
    else if (['quan', 'huyen', 'quanhuyen', 'phuong', 'xa', 'phuongxa', 'khuvuc', 'district', 'ward'].includes(kn)) { coTruongDiaChi = true; out[k] = b.khuVuc; }
    else if (['duong', 'tenduong', 'street'].includes(kn)) { coTruongDiaChi = true; out[k] = b.duong; }
    else if (kn === 'sonha') out[k] = b.soNha;
    else if (kn === 'mota') out[k] = moTaToaNha(b);
    else if (/tang/.test(kn) && typeof v === 'number') out[k] = b.soTang;
    else if (/phong/.test(kn) && typeof v === 'number') out[k] = b.soPhong;
    else if (Array.isArray(v)) out[k] = [];
    else out[k] = v;
  }

  out.tenToaNha = b.ten;
  if (!coTruongDiaChi) {
    out.diaChi = dayDu;
    out.thanhPho = b.thanhPho;
  }
  return { doc: out, coTruongDiaChi };
}

// ---------- Đổi ngẫu nhiên thông số cho phòng cũ (cố định theo mã phòng nên chạy lại vẫn ra y vậy) ----------
function taoLaiThongSoPhongCu(maPhong, tang) {
  let seed = 7;
  for (const c of maPhong) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const chance = (p) => rnd() < p;
  const dienTich = 18 + Math.floor(rnd() * 19); // 18 - 36 m²
  const tn = [];
  if (chance(0.95)) tn.push('wifi');
  if (chance(0.9)) tn.push('nonglanh');
  if (chance(0.85)) tn.push('giuong');
  if (chance(0.8)) tn.push('tuquanao');
  if (chance(0.55)) tn.push('dieuhoa');
  if (chance(0.4)) tn.push('tulanh');
  if (chance(0.3)) tn.push('banlamviec');
  if (chance(0.25)) tn.push('ghe');
  if (chance(0.2)) tn.push('tivi');
  if (chance(0.15)) tn.push('maygiat');
  if (dienTich >= 24 && chance(0.3)) { tn.push('bep'); if (chance(0.7)) tn.push('noi'); if (chance(0.6)) tn.push('chen'); }
  for (const k of ['wifi', 'nonglanh', 'giuong']) if (tn.length < 3 && !tn.includes(k)) tn.push(k);
  const bonus = { dieuhoa: 330000, tulanh: 110000, maygiat: 90000, bep: 160000, tivi: 80000, banlamviec: 50000, ghe: 20000 };
  let gia = dienTich * 122000 * (1 + 0.03 * Math.max(0, (tang || 1) - 1)) * (0.9 + rnd() * 0.22);
  for (const k of tn) gia += bonus[k] || 0;
  gia = Math.max(1500000, Math.round(gia / 50000) * 50000);
  const huong = ['Đông', 'Tây', 'Nam', 'Bắc', 'Đông Nam', 'Đông Bắc', 'Tây Nam', 'Tây Bắc'][Math.floor(rnd() * 8)];
  const dac = [`cửa sổ hướng ${huong}`];
  if (chance(0.35)) dac.push('có ban công riêng');
  if (chance(0.5)) dac.push('khu vệ sinh khép kín');
  if (dienTich <= 22 && chance(0.4)) dac.push('có gác lửng');
  return {
    dienTich,
    giaThue: gia,
    tienCoc: chance(0.3) ? gia * 2 : gia,
    soNguoiToiDa: dienTich < 20 ? 1 + Math.floor(rnd() * 2) : dienTich < 26 ? 2 : dienTich < 32 ? 2 + Math.floor(rnd() * 2) : 3 + Math.floor(rnd() * 2),
    tienNghi: tn,
    moTa: `Phòng ${maPhong} tầng ${tang || 1}, rộng ${dienTich}m², ${dac.join(', ')}.`,
  };
}

// ---------- Model ----------
function taoModel(mongoose) {
  const { Schema } = mongoose;
  const PhongSchema = new Schema(
    {
      maPhong: { type: String, required: true, unique: true, trim: true, uppercase: true, match: [/^[A-Z0-9]+$/, 'Mã phòng chỉ được chứa chữ cái và số'] },
      toaNha: { type: Schema.Types.ObjectId, ref: 'ToaNha', required: true },
      tang: { type: Number, required: true, min: [0, 'Tầng phải >= 0'] },
      dienTich: { type: Number, required: true, min: [1, 'Diện tích phải > 0'] },
      giaThue: { type: Number, required: true, min: [0, 'Giá thuê phải >= 0'] },
      tienCoc: { type: Number, required: true, min: [0, 'Tiền cọc phải >= 0'] },
      moTa: { type: String, trim: true, maxlength: [1000, 'Mô tả tối đa 1000 ký tự'] },
      anhPhong: [{ type: String, trim: true }],
      tienNghi: [
        {
          type: String,
          enum: ['dieuhoa', 'nonglanh', 'tulanh', 'giuong', 'tuquanao', 'banlamviec', 'ghe', 'tivi', 'wifi', 'maygiat', 'bep', 'noi', 'chen', 'bat'],
          trim: true,
        },
      ],
      trangThai: { type: String, enum: ['trong', 'daDat', 'dangThue', 'baoTri'], default: 'trong' },
      soNguoiToiDa: { type: Number, required: true, min: [1, 'Số người tối đa phải > 0'], max: [10, 'Số người tối đa <= 10'] },
    },
    { timestamps: { createdAt: 'ngayTao', updatedAt: 'ngayCapNhat' }, autoIndex: false }
  );
  const ToaNhaSchema = new Schema({}, { strict: false, autoIndex: false });
  return {
    Phong: mongoose.models.Phong || mongoose.model('Phong', PhongSchema),
    ToaNha: mongoose.models.ToaNha || mongoose.model('ToaNha', ToaNhaSchema),
  };
}

// ---------- Luồng chính ----------
async function thucHien({ mongoose, Phong, ToaNha, thu, log = console.log }) {
  const mau = await ToaNha.findOne({}).lean();
  if (!mau) {
    log('⚠️  Chưa có tòa nhà mẫu nào trong hệ thống, sẽ tạo tòa nhà với các trường cơ bản (tenToaNha, diaChi, thanhPho).');
    log('   Nếu model ToaNha của bạn bắt buộc thêm trường khác, hãy tạo thử 1 tòa nhà bằng giao diện trước rồi chạy lại.\n');
  }

  let canhBaoDiaChi = false;
  const toaNhaMoi = [];
  const plan = []; // { b, idToaNha, ten, laMoi }

  for (const b of TOA_NHA) {
    const co = await ToaNha.findOne({ tenToaNha: new RegExp('^' + escapeRegex(b.ten) + '$', 'i') }).select('_id').lean();
    if (co) {
      plan.push({ b, idToaNha: co._id, laMoi: false });
      continue;
    }
    const { doc, coTruongDiaChi } = dungToaNha(mau, b);
    if (mau && !coTruongDiaChi) canhBaoDiaChi = true;
    const id = new mongoose.Types.ObjectId();
    doc._id = id;
    toaNhaMoi.push(doc);
    plan.push({ b, idToaNha: id, laMoi: true });
  }

  // Sinh & kiểm tra phòng
  const tatCaPhong = [];
  const loi = new Set();
  for (const { b, idToaNha } of plan) {
    for (const p of taoDanhSachPhong(b, idToaNha)) {
      try {
        await new Phong(p).validate();
      } catch (err) {
        if (!err || !err.errors) throw err;
        Object.values(err.errors).forEach((e) => loi.add(`${p.maPhong}: ${e.message}`));
      }
      tatCaPhong.push(p);
    }
  }
  if (loi.size) throw new Error('Dữ liệu phòng chưa hợp lệ:\n' + [...loi].slice(0, 10).map((l) => '   - ' + l).join('\n'));

  const daCo = await Phong.find({ maPhong: { $in: tatCaPhong.map((p) => p.maPhong) } }).select('maPhong').lean();
  const setDaCo = new Set(daCo.map((p) => p.maPhong));
  const canThem = tatCaPhong.filter((p) => !setDaCo.has(p.maPhong));

  // Phòng cần cập nhật ảnh:
  //  - chưa có ảnh (chỉ gắn khi có ảnh để gắn: ảnh thật hoặc DUNG_ANH_MINH_HOA = true)
  //  - đang dùng ảnh picsum: thay bằng ảnh thật, hoặc xóa đi nếu không dùng ảnh minh họa
  const dieuKienAnh = [];
  if (CO_ANH_THAT || DUNG_ANH_MINH_HOA) dieuKienAnh.push({ anhPhong: { $exists: false } }, { anhPhong: { $size: 0 } });
  if (CO_ANH_THAT || !DUNG_ANH_MINH_HOA) dieuKienAnh.push({ anhPhong: /picsum\.photos/ });
  const thieuAnh = dieuKienAnh.length ? await Phong.find({ $or: dieuKienAnh }).select('maPhong').lean() : [];

  // Phòng cũ (không nằm trong file dữ liệu) cần làm mới thông số
  const tatCaMa = tatCaPhong.map((p) => p.maPhong);
  const phongCu = LAM_MOI_PHONG_CU && !XOA_PHONG_CU ? await Phong.find({ maPhong: { $nin: tatCaMa }, trangThai: 'trong' }).select('maPhong tang').lean() : [];

  // Phòng cũ cần xóa hẳn
  let phongXoa = [];
  let phongGiuLai = [];
  if (XOA_PHONG_CU) {
    const toaCu = await ToaNha.findOne({ tenToaNha: new RegExp('^' + escapeRegex(TEN_TOA_CU) + '$', 'i') }).select('_id').lean();
    if (!toaCu) log(`ℹ️  Không tìm thấy tòa "${TEN_TOA_CU}" nên không có phòng cũ nào để xóa.`);
    else {
      const cu = await Phong.find({ toaNha: toaCu._id, maPhong: { $nin: tatCaMa } }).select('maPhong trangThai').lean();
      phongXoa = cu.filter((p) => p.trangThai === 'trong');
      phongGiuLai = cu.filter((p) => p.trangThai !== 'trong');
    }
  }

  // Xem trước
  log(`🏢 Tòa nhà: ${toaNhaMoi.length} mới, ${plan.length - toaNhaMoi.length} đã có sẵn`);
  log(`🚪 Phòng:   ${canThem.length} sẽ thêm mới, ${setDaCo.size} đã tồn tại (bỏ qua)`);
  const moTaAnh = CO_ANH_THAT ? `dùng ${DANH_SACH_ANH.length} ảnh thật của bạn` : DUNG_ANH_MINH_HOA ? 'dùng ảnh minh họa picsum' : 'chưa có ảnh thật: để trống và xóa ảnh picsum cũ';
  log(`🖼️  Ảnh:     ${canThem.length} phòng mới + ${thieuAnh.length} phòng cũ cần cập nhật — ${moTaAnh}`);
  if (XOA_PHONG_CU) {
    log(`🗑️  Xóa hẳn phòng cũ của "${TEN_TOA_CU}": ${phongXoa.length} phòng đang "Trống"` + (phongXoa.length ? ` (${phongXoa.map((p) => p.maPhong).sort().join(', ')})` : ''));
    if (phongGiuLai.length) log(`   ⚠️  Giữ lại ${phongGiuLai.length} phòng không phải "Trống": ${phongGiuLai.map((p) => `${p.maPhong} (${p.trangThai})`).join(', ')}`);
  }
  if (LAM_MOI_PHONG_CU) log(`🎲 Làm mới thông số ngẫu nhiên: ${phongCu.length} phòng cũ đang "Trống"`);
  log('');

  const thongKe = {};
  for (const { b, laMoi } of plan) {
    const t = (thongKe[b.thanhPho] = thongKe[b.thanhPho] || { toa: 0, phong: 0 });
    t.toa++;
    t.phong += b.soPhong;
    const gs = (PHONG_THEO_TOA[b.ma] || []).map((p) => p.giaThue);
    log(`   ${laMoi ? '＋' : '＝'} ${b.ten.padEnd(32)} ${diaChiDayDu(b)}  |  ${b.soPhong} phòng, ${tien(Math.min(...gs))} - ${tien(Math.max(...gs))}/tháng`);
  }
  log('');
  for (const [tp, t] of Object.entries(thongKe)) log(`   ${tp}: ${t.toa} tòa, ${t.phong} phòng`);

  if (canhBaoDiaChi) {
    log('\n⚠️  Tòa nhà mẫu của bạn không có trường địa chỉ quen thuộc nên script thêm "diaChi" và "thanhPho".');
    log('   Nếu model ToaNha trong src/models đặt tên trường khác, hãy gửi cho mình file đó để mình chỉnh lại.');
  }

  if (thu) {
    log('\n👀 Đây chỉ là chạy thử, CHƯA ghi gì vào database. Thấy ổn thì chạy lại không có --thu để thêm thật.');
    return { toa: 0, phong: 0, anh: 0 };
  }

  // Ghi vào database
  if (toaNhaMoi.length) await ToaNha.insertMany(toaNhaMoi, { ordered: false });
  let nPhong = 0;
  if (canThem.length) nPhong = (await Phong.insertMany(canThem, { ordered: false })).length;

  let nXoa = 0;
  if (phongXoa.length) nXoa = (await Phong.deleteMany({ _id: { $in: phongXoa.map((p) => p._id) } })).deletedCount;

  let nAnh = 0;
  if (thieuAnh.length) {
    const kq = await Phong.bulkWrite(
      thieuAnh.map((p) => ({ updateOne: { filter: { _id: p._id }, update: { $set: { anhPhong: taoAnhPhong(p.maPhong) } } } }))
    );
    nAnh = kq.modifiedCount;
  }

  let nCu = 0;
  if (phongCu.length) {
    const kq = await Phong.bulkWrite(
      phongCu.map((p) => ({ updateOne: { filter: { _id: p._id }, update: { $set: taoLaiThongSoPhongCu(p.maPhong, p.tang) } } }))
    );
    nCu = kq.modifiedCount;
  }

  log(`\n✅ Đã thêm ${toaNhaMoi.length} tòa nhà, ${nPhong} phòng mới; cập nhật ảnh cho ${nAnh} phòng cũ; làm mới thông số ${nCu} phòng cũ; xóa ${nXoa} phòng cũ. Tải lại trang để xem.`);
  return { toa: toaNhaMoi.length, phong: nPhong, anh: nAnh, cu: nCu, xoa: nXoa };
}

async function main() {
  const thu = process.argv.includes('--thu');
  napEnv();

  if (!process.env.MONGODB_URI) {
    console.error('❌ Chưa có MONGODB_URI. Hãy kiểm tra file .env ở thư mục gốc project.');
    process.exit(1);
  }
  let mongoose;
  try {
    mongoose = require('mongoose');
  } catch {
    console.error('❌ Chưa cài thư viện. Hãy chạy "npm install --legacy-peer-deps" trước, rồi chạy lại.');
    process.exit(1);
  }

  try {
    console.log('⏳ Đang kết nối MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  } catch (e) {
    console.error('❌ Không kết nối được MongoDB: ' + e.message);
    console.error('   Kiểm tra: (1) cluster Atlas đã Resume chưa, (2) Network Access đã cho phép IP, (3) mật khẩu trong MONGODB_URI.');
    process.exit(1);
  }

  try {
    const { Phong, ToaNha } = taoModel(mongoose);
    await thucHien({ mongoose, Phong, ToaNha, thu });
  } catch (e) {
    console.error('\n❌ ' + e.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  main();
} else {
  module.exports = { TOA_NHA, taoDanhSachPhong, dungToaNha, taoAnhPhong, thucHien, taoModel };
}
