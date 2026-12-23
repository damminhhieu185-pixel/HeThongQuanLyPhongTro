#!/usr/bin/env node
/**
 * SỬA LỖI "CCCD đã tồn tại trong hệ thống" KHI ĐĂNG KÝ TÀI KHOẢN KHÁCH HÀNG
 * ---------------------------------------------------------------
 * Nguyên nhân: trong database đang có chỉ mục (index) cũ của trường cccd bắt buộc DUY NHẤT
 * kể cả khi để trống, nên người đăng ký thứ 2 trở đi (không có CCCD) bị báo trùng.
 *
 * Chạy ở thư mục gốc project (nơi có package.json):
 *
 *   node scripts/sua-index-cccd.js --thu   -> chỉ xem tình trạng, KHÔNG sửa gì
 *   node scripts/sua-index-cccd.js         -> sửa thật
 *
 * Script chỉ đổi chỉ mục của cccd, KHÔNG xóa hay sửa tài khoản nào. Chạy lại nhiều lần vẫn an toàn.
 */

const fs = require('fs');
const path = require('path');

const TEN_COLLECTION = 'khachthues'; // mongoose.model('KhachThue') -> collection 'khachthues'

// Chỉ mục mới: chỉ bắt buộc duy nhất với những khách CÓ nhập CCCD (chuỗi không rỗng).
const KIEU_INDEX = { cccd: 1 };
const TUY_CHON_INDEX = {
  name: 'cccd_1',
  unique: true,
  partialFilterExpression: { cccd: { $type: 'string', $gt: '' } },
};

function napEnv() {
  const goc = path.join(__dirname, '..');
  for (const ten of ['.env.local', '.env']) {
    const file = path.join(goc, ten);
    if (!fs.existsSync(file)) continue;
    const noiDung = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
    for (const dong of noiDung.split(/\r?\n/)) {
      const m = dong.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m || dong.trim().startsWith('#')) continue;
      let giaTri = m[2];
      if (/^".*"$/.test(giaTri) || /^'.*'$/.test(giaTri)) giaTri = giaTri.slice(1, -1);
      if (process.env[m[1]] === undefined) process.env[m[1]] = giaTri;
    }
  }
}

const laIndexCccd = (ix) => ix && ix.key && Object.keys(ix.key).length === 1 && ix.key.cccd !== undefined;
const daDung = (ix) =>
  laIndexCccd(ix) && ix.unique === true && ix.partialFilterExpression && JSON.stringify(ix.partialFilterExpression) === JSON.stringify(TUY_CHON_INDEX.partialFilterExpression);

async function thucHien({ col, thu, log = console.log }) {
  const indexes = await col.indexes();
  const cu = indexes.filter(laIndexCccd);

  log(`📚 Collection "${TEN_COLLECTION}" có ${await col.countDocuments({})} tài khoản.`);
  const khongCccd = await col.countDocuments({ $or: [{ cccd: { $exists: false } }, { cccd: null }, { cccd: '' }] });
  log(`   - Tài khoản chưa có CCCD (thiếu / null / rỗng): ${khongCccd}`);
  log(`   - Chỉ mục hiện tại của cccd: ${cu.length ? cu.map((i) => `${i.name} (unique=${!!i.unique}, sparse=${!!i.sparse}, partial=${!!i.partialFilterExpression})`).join('; ') : 'chưa có'}`);

  if (cu.length === 1 && daDung(cu[0])) {
    log('\n✅ Chỉ mục đã đúng, không cần sửa gì. Nếu vẫn lỗi, hãy xóa thư mục .next, chạy lại npm run dev và thử lại.');
    return { sua: false };
  }

  // Kiểm tra trước: có CCCD thật nào bị trùng nhau không (sẽ làm không tạo được chỉ mục unique)
  const trung = await col
    .aggregate([
      { $match: { cccd: { $type: 'string', $gt: '' } } },
      { $group: { _id: '$cccd', n: { $sum: 1 } } },
      { $match: { n: { $gt: 1 } } },
    ])
    .toArray();
  if (trung.length) {
    throw new Error(`Có ${trung.length} số CCCD thật bị trùng giữa các tài khoản (${trung.map((t) => t._id).join(', ')}). Hãy xử lý các tài khoản trùng này trước rồi chạy lại.`);
  }

  log(`\n🛠  Sẽ xóa chỉ mục cũ: ${cu.map((i) => i.name).join(', ') || '(không có)'}`);
  log('   Sẽ tạo chỉ mục mới: cccd duy nhất, chỉ áp dụng cho tài khoản có CCCD.');

  if (thu) {
    log('\n👀 Đây chỉ là chạy thử, CHƯA sửa gì. Thấy ổn thì chạy lại không có --thu.');
    return { sua: false };
  }

  for (const ix of cu) await col.dropIndex(ix.name);
  await col.createIndex(KIEU_INDEX, TUY_CHON_INDEX);
  log('\n✅ Đã sửa xong chỉ mục cccd. Hãy thử đăng ký lại tài khoản trên trang /dang-ky.');
  return { sua: true };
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
    process.exit(1);
  }
  try {
    const col = mongoose.connection.db.collection(TEN_COLLECTION);
    await thucHien({ col, thu });
  } catch (e) {
    console.error('\n❌ ' + e.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) main();
else module.exports = { thucHien, daDung, TUY_CHON_INDEX };
