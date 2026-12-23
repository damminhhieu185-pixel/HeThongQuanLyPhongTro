'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { 
  Eye, 
  EyeOff, 
  Building2, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  X,
  Headphones,
  Globe,
  Layers,
  Mail
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// 50 NGÔN NGỮ HÀNG ĐẦU THẾ GIỚI
const languages50 = [
  { code: 'vi', name: '🇻🇳 Tiếng Việt' },
  { code: 'en', name: '🇬🇧 English' },
  { code: 'zh', name: '🇨🇳 中文 (Chinese)' },
  { code: 'ja', name: '🇯🇵 日本語 (Japanese)' },
  { code: 'ko', name: '🇰🇷 한국어 (Korean)' },
  { code: 'fr', name: '🇫🇷 Français' },
  { code: 'de', name: '🇩🇪 Deutsch' },
  { code: 'es', name: '🇪🇸 Español' },
  { code: 'ru', name: '🇷🇺 Русский' },
  { code: 'th', name: '🇹🇭 ไทย' },
  { code: 'ar', name: '🇸🇦 العربية' },
  { code: 'it', name: '🇮🇹 Italiano' },
  { code: 'pt', name: '🇵🇹 Português' },
  { code: 'hi', name: '🇮🇳 हिन्दी' },
  { code: 'id', name: '🇮🇩 Bahasa Indonesia' },
  { code: 'ms', name: '🇲🇾 Bahasa Melayu' },
  { code: 'tr', name: '🇹🇷 Türkçe' },
  { code: 'nl', name: '🇳🇱 Nederlands' },
  { code: 'pl', name: '🇵🇱 Polski' },
  { code: 'sv', name: '🇸🇪 Svenska' },
  { code: 'uk', name: '🇺🇦 Українська' },
  { code: 'el', name: '🇬🇷 Ελληνικά' },
  { code: 'cs', name: '🇨🇿 Čeština' },
  { code: 'hu', name: '🇭🇺 Magyar' },
  { code: 'ro', name: '🇷🇴 Română' },
  { code: 'da', name: '🇩🇰 Dansk' },
  { code: 'fi', name: '🇫🇮 Suomi' },
  { code: 'no', name: '🇳🇴 Norsk' },
  { code: 'he', name: '🇮🇱 עברית' },
  { code: 'fa', name: '🇮🇷 فارسی' },
  { code: 'ur', name: '🇵🇰 اردو' },
  { code: 'bn', name: '🇧🇩 বাংলা' },
  { code: 'ta', name: '🇮🇳 தமிழ்' },
  { code: 'te', name: '🇮🇳 తెలుగు' },
  { code: 'mr', name: '🇮🇳 मराठी' },
  { code: 'fil', name: '🇵🇭 Filipino' },
  { code: 'sw', name: '🇰🇪 Kiswahili' },
  { code: 'af', name: '🇿🇦 Afrikaans' },
  { code: 'sq', name: '🇦🇱 Shqip' },
  { code: 'hy', name: '🇦🇲 Հայերեն' },
  { code: 'az', name: '🇦🇿 Azərbaycan' },
  { code: 'eu', name: '🇪🇸 Euskara' },
  { code: 'be', name: '🇧🇾 Беларуская' },
  { code: 'bs', name: '🇧🇦 Bosanski' },
  { code: 'bg', name: '🇧🇬 Български' },
  { code: 'ca', name: '🇪🇸 Català' },
  { code: 'et', name: '🇪🇪 Eesti' },
  { code: 'gl', name: '🇪🇸 Galego' },
  { code: 'ka', name: '🇬🇪 ქართული' },
];

const i18nDict: Record<string, Record<string, string>> = {
  vi: {
    heroBadge: 'TÌM VÀ THUÊ PHÒNG 1 CÁCH NHANH CHÓNG !',
    heroDesc: 'Hệ thống quản lý, tìm kiếm phòng trọ thông minh tích hợp AI ký hợp đồng điện tử và pass phòng chính chủ.',
    aiSig: 'Ký AI',
    direct: 'Trực tiếp',
    owner: 'Chính chủ',
    price100: '100% Giá gốc',
    gpsMap: 'GPS Map',
    mapStd: 'Bản đồ chuẩn',
    tabLogin: 'ĐĂNG NHẬP',
    tabRegister: 'ĐĂNG KÝ MỚI',
    fullName: 'Họ và tên',
    phone: 'Số điện thoại',
    email: 'Email đăng nhập',
    password: 'Mật khẩu',
    confirmPass: 'Xác nhận mật khẩu',
    remember: 'Ghi nhớ',
    forgot: 'Quên mật khẩu?',
    btnLogin: 'ĐĂNG NHẬP HỆ THỐNG',
    btnRegister: 'TẠO TÀI KHOẢN MỚI',
    explore: 'XEM DANH SÁCH PHÒNG TRỌ NGAY',
    galleryBadge: 'CHÀO MỪNG BẠN ĐẾN VỚI PHONGTROHUB.COM',
    galleryTitle: 'Hình Ảnh Không Gian Sống Nghệ Thuật',
    gallerySub: 'Hiệu ứng ảnh 8D đè lớp chuyển động liên tục đa chiều.',
    footerBrand: 'PhongTroHub by Group 2',
    footerHotline: 'Hotline Tổng Đài',
    footerSupport: 'Hỗ Trợ Khách Hàng',
    companyTitle: 'CÔNG TY CỔ PHẦN PHONGTROHUB VIỆT NAM',
    address: 'Trụ sở: Số 296 Đường Cầu Diễn, Phố Nhổn, Phường Từ Liêm, Hà Nội, Việt Nam.',
    guideTitle: 'HƯỚNG DẪN',
    aboutUs: 'Về chúng tôi',
    pricing: 'Báo giá và hỗ trợ',
    faq: 'Câu hỏi thường gặp',
    termsTitle: 'QUY ĐỊNH',
    postRules: 'Quy định đăng tin',
    opRules: 'Quy chế hoạt động',
    terms: 'Điều khoản thỏa thuận',
    langTitle: 'QUỐC GIA & NGÔN NGỮ',
    branchesTitle: '▼ Xem chi nhánh của PhongTroHub.com.vn',
    branchHcm: 'Chi nhánh TP. Hồ Chí Minh',
    branchHcmAddr: 'Tầng 2 & 3, Tháp B Tòa nhà Viettel, 285 Cách Mạng Tháng Tám, Phường Hòa Hưng, TP.HCM',
    branchHp: 'Chi nhánh Hải Phòng',
    branchHpAddr: 'Phòng 502, Tầng 5 tòa nhà TD Business Center, Lô 20A đường Lê Hồng Phong, Hải Phòng',
    branchBd: 'Chi nhánh Bình Dương',
    branchBdAddr: 'Tầng 05, Tòa nhà Becamex Tower, số 230 Đại lộ Bình Dương, Thủ Dầu Một',
    branchDn: 'Chi nhánh Đà Nẵng',
    branchDnAddr: 'Tầng 9 Vĩnh Trung Plaza, 255-257 Hùng Vương, Thanh Khê, Đà Nẵng',
    branchVt: 'Chi nhánh Vũng Tàu',
    branchVtAddr: 'Số 111 Hoàng Hoa Thám, Phường Thắng Tam, Thành phố Vũng Tàu',
    branchNt: 'Chi nhánh Nha Trang',
    branchNtAddr: '11 Lý Thánh Tôn, Phường Lộc Thọ, Thành phố Nha Trang, Khánh Hòa',
    registeredGov: 'ĐÃ ĐĂNG KÝ BỘ CÔNG THƯƠNG',
    forgotTitle: 'Khôi Phục Mật Khẩu',
    forgotSub: 'Nhập Email hoặc SĐT đã đăng ký.',
    btnCancel: 'Hủy bỏ',
    btnSendReq: 'Gửi yêu cầu',
  },
  en: {
    heroBadge: 'Smart Rental Platform 2026',
    heroDesc: 'Smart room search & management system integrated with AI e-signature and direct landlord listing.',
    aiSig: 'AI Sign',
    direct: 'Direct',
    owner: 'Landlord',
    price100: '100% Best Price',
    gpsMap: 'GPS Map',
    mapStd: 'Standard Map',
    tabLogin: 'LOG IN',
    tabRegister: 'REGISTER',
    fullName: 'Full Name',
    phone: 'Phone Number',
    email: 'Email Address',
    password: 'Password',
    confirmPass: 'Confirm Password',
    remember: 'Remember me',
    forgot: 'Forgot password?',
    btnLogin: 'SIGN IN TO SYSTEM',
    btnRegister: 'CREATE ACCOUNT',
    explore: 'EXPLORE AVAILABLE ROOMS NOW',
    galleryBadge: '8D DYNAMIC PHOTO GALLERY',
    galleryTitle: 'Artistic Living Space Gallery',
    gallerySub: 'Multi-layered 8D motion parallax picture slideshow.',
    footerBrand: 'PhongTroHub by Group 2',
    footerHotline: 'Hotline Center',
    footerSupport: 'Customer Support',
    companyTitle: 'PHONGTROHUB VIETNAM JOINT STOCK COMPANY',
    address: 'HQ: No. 296 Cau Dien Street, Nhon Street, Tu Liem Ward, Hanoi, Vietnam.',
    guideTitle: 'GUIDELINES',
    aboutUs: 'About Us',
    pricing: 'Pricing & Support',
    faq: 'Frequently Asked Questions',
    termsTitle: 'REGULATIONS',
    postRules: 'Posting Rules',
    opRules: 'Operating Regulations',
    terms: 'Terms & Conditions',
    langTitle: 'COUNTRY & LANGUAGE',
    branchesTitle: '▼ View PhongTroHub.com.vn Branches',
    branchHcm: 'Ho Chi Minh City Branch',
    branchHcmAddr: 'Fl 2-3, Tower B Viettel Bldg, 285 Cach Mang Thang Tam, Dist 10, HCMC',
    branchHp: 'Hai Phong Branch',
    branchHpAddr: 'Rm 502, Fl 5 TD Business Center, 20A Le Hong Phong, Hai Phong',
    branchBd: 'Binh Duong Branch',
    branchBdAddr: 'Fl 5, Becamex Tower, 230 Binh Duong Blvd, Thu Dau Mot',
    branchDn: 'Da Nang Branch',
    branchDnAddr: 'Fl 9 Vinh Trung Plaza, 255-257 Hung Vuong, Da Nang',
    branchVt: 'Vung Tau Branch',
    branchVtAddr: 'No 111 Hoang Hoa Tham, Thang Tam Ward, Vung Tau',
    branchNt: 'Nha Trang Branch',
    branchNtAddr: '11 Ly Thanh Ton, Loc Tho Ward, Nha Trang, Khanh Hoa',
    registeredGov: 'REGISTERED WITH MINISTRY OF INDUSTRY & TRADE',
    forgotTitle: 'Recover Password',
    forgotSub: 'Enter registered Email or Phone.',
    btnCancel: 'Cancel',
    btnSendReq: 'Send Request',
  }
};

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmailOrPhone, setForgotEmailOrPhone] = useState('');

  // NGÔN NGỮ TOÀN CỤC & ĐỒNG BỘ LOCALSTORAGE
  const [currentLang, setCurrentLang] = useState('vi');

  useEffect(() => {
    const savedLang = localStorage.getItem('phongtro_lang');
    if (savedLang) setCurrentLang(savedLang);

    const handleStorageChange = (e: Event) => {
      const updatedLang = localStorage.getItem('phongtro_lang');
      if (updatedLang) setCurrentLang(updatedLang);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('phongtro_lang_change', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('phongtro_lang_change', handleStorageChange);
    };
  }, []);

  const handleLangChange = (code: string) => {
    setCurrentLang(code);
    localStorage.setItem('phongtro_lang', code);
    window.dispatchEvent(new Event('phongtro_lang_change'));
    toast.success(`Language: ${code.toUpperCase()}`);
  };

  const t = (key: string) => {
    const langObj = i18nDict[currentLang] || i18nDict['en'] || i18nDict['vi'];
    return langObj[key] || i18nDict['vi'][key] || key;
  };

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  // 10+ ẢNH NỀN ĐỘNG SLIDER CHUYỂN CỰC NHANH (1.8 GIÂY / ẢNH) - SÁNG RÕ ĐẬM NÉT
  const bgImages = [
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=90',
    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=2000&q=90',
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=2000&q=90',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=90',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=2000&q=90',
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=2000&q=90',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=2000&q=90'
  ];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // BỘ ẢNH TĨNH ĐỘNG 8D ĐÈ LỚP NGHỆ THUẬT (FULL MÀN HÌNH - PHÓNG TO SANG TRỌNG)
  const gallery8D = [
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1920&q=80'
  ];
  const [galleryIndex, setGalleryIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % bgImages.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [bgImages.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      setGalleryIndex((prev) => (prev + 1) % gallery8D.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [gallery8D.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (isRegister) {
      if (password !== confirmPassword) {
        toast.error("Mật khẩu xác nhận không trùng khớp!");
        setLoading(false);
        return;
      }
      const normalizedEmail = email.trim().toLowerCase();
      if (localStorage.getItem(`phongtro_registered_user_${normalizedEmail}`)) {
        toast.error("Email này đã được đăng ký rồi! Vui lòng dùng email khác hoặc đăng nhập.");
        setLoading(false);
        return;
      }
      try {
        const checkRes = await fetch('/api/auth/check-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: normalizedEmail }),
        });
        const checkData = await checkRes.json();
        if (checkData.exists) {
          toast.error("Email này đã được đăng ký rồi! Vui lòng dùng email khác hoặc đăng nhập.");
          setLoading(false);
          return;
        }
      } catch (e) {}
      toast.loading("...");
      setTimeout(() => {
        const newUserProfile = {
          hoTen: fullName.trim(),
          soDienThoai: phone.trim(),
          email: normalizedEmail,
          soTaiKhoanNganHang: '',
        };
        localStorage.setItem(
          `phongtro_registered_user_${normalizedEmail}`,
          JSON.stringify(newUserProfile)
        );
        localStorage.setItem('phongtro_profile', JSON.stringify(newUserProfile));
        toast.dismiss();
        toast.success("Đăng ký thành công!");
        setIsRegister(false);
        setLoading(false);
      }, 1000);
    } else {
      toast.loading("...");
      setTimeout(() => {
        const normalizedEmail = email.trim().toLowerCase();
        const registeredRaw = localStorage.getItem(
          `phongtro_registered_user_${normalizedEmail}`
        );
        if (registeredRaw) {
          localStorage.setItem('phongtro_profile', registeredRaw);
        } else {
          localStorage.setItem(
            'phongtro_profile',
            JSON.stringify({
              hoTen: normalizedEmail.split('@')[0] || 'Khách hàng',
              soDienThoai: '',
              email: normalizedEmail,
              soTaiKhoanNganHang: '',
            })
          );
        }
        toast.dismiss();
        toast.success("Đăng nhập thành công!");
        router.push('/khach-hang');
      }, 800);
    }
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmailOrPhone.trim()) {
      toast.error("Vui lòng nhập Email hoặc Số điện thoại!");
      return;
    }
    toast.loading("...");
    setTimeout(() => {
      toast.dismiss();
      toast.success("Đã gửi liên kết khôi phục!");
      setShowForgotModal(false);
      setForgotEmailOrPhone('');
    }, 1000);
  };

  const handleGuestExplore = () => {
    localStorage.removeItem('phongtro_profile');
    router.push('/xem-phong');
  };

  return (
    <div className="relative w-full min-h-screen bg-slate-950 font-sans text-slate-900 selection:bg-amber-400 selection:text-slate-900 overflow-x-hidden">
      
      {/* 🌐 BỘ CHỌN 50 NGÔN NGỮ Ở ĐỈNH ĐẦU BÊN PHẢI */}
      <div className="absolute top-4 right-4 sm:right-8 z-50 flex items-center gap-2 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-2xl border border-slate-300 shadow-md">
        <Globe className="w-4 h-4 text-amber-600 animate-spin" />
        <select 
          value={currentLang}
          onChange={(e) => handleLangChange(e.target.value)}
          className="bg-transparent text-xs font-black text-slate-900 outline-none cursor-pointer pr-1"
        >
          {languages50.map((lang) => (
            <option key={lang.code} value={lang.code} className="text-slate-900 font-bold">
              {lang.name}
            </option>
          ))}
        </select>
      </div>

      {/* --- PHẦN 1: HERO CONTAINER VỚI ẢNH NỀN SÁNG ĐẬM RÕ NÉT VÀ NÚT TÁCH BIỆT Ở GIỮA --- */}
      <div className="relative w-full min-h-screen flex flex-col items-center justify-between p-4 sm:p-8 lg:p-12 overflow-hidden">
        
        {/* SLIDER ẢNH NỀN ĐẬM RÕ NÉT KHÔNG BỊ MỜ */}
        {bgImages.map((img, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-all duration-700 ease-in-out transform ${
              index === currentImageIndex 
                ? 'opacity-100 scale-100' 
                : 'opacity-0 scale-105'
            }`}
            style={{
              backgroundImage: `url(${img})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        ))}

        {/* PHỦ DẢI MÀU NHẸ VỪA ĐỦ ĐỂ CHỮ NỔI BẬT NHƯNG NỀN VẪN ĐẬM VÀ RÕ NÉT 100% */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-slate-900/10 to-transparent" />

        {/* HÀNG KHU VỰC CHÍNH BÊN TRÊN */}
        <div className="relative z-10 max-w-7xl w-full flex flex-col lg:flex-row items-center justify-between gap-12 py-6">
          
          {/* BÊN TRÁI: TIÊU ĐỀ HỆ THỐNG PHONGTROHUB */}
          <div className="w-full lg:w-1/2 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/90 text-white text-xs font-black tracking-widest uppercase shadow-lg backdrop-blur-md border border-amber-300">
              <Sparkles className="w-4 h-4 text-yellow-300" /> {t('heroBadge')}
            </div>

            <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-white drop-shadow-md leading-none">
              PHONGTRO<span className="text-amber-400 underline decoration-amber-400 decoration-wavy underline-offset-8">HUB</span>
            </h1>

            <p className="text-base sm:text-xl text-slate-100 font-semibold max-w-xl leading-relaxed drop-shadow-sm bg-slate-900/40 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
              {t('heroDesc')}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 max-w-lg mx-auto lg:mx-0">
              <div className="p-3 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-md flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0" />
                <div className="text-left"><p className="text-xs font-black text-slate-900">{t('aiSig')}</p><p className="text-[10px] text-slate-500">{t('direct')}</p></div>
              </div>
              <div className="p-3 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-md flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
                <div className="text-left"><p className="text-xs font-black text-slate-900">{t('owner')}</p><p className="text-[10px] text-slate-500">{t('price100')}</p></div>
              </div>
              <div className="p-3 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-md flex items-center gap-2 col-span-2 sm:col-span-1">
                <Building2 className="w-5 h-5 text-blue-500 shrink-0" />
                <div className="text-left"><p className="text-xs font-black text-slate-900">{t('gpsMap')}</p><p className="text-[10px] text-slate-500">{t('mapStd')}</p></div>
              </div>
            </div>
          </div>

          {/* BÊN PHẢI: FORM ĐĂNG NHẬP RỘNG RÃI VỚI MASCOT GẤU TRÚC 3D LÓ ĐẦU */}
          <div className="w-full lg:w-[520px] shrink-0 pt-10">
            <div className="relative">
              
              {/* 🐼 MASCOT GẤU TRÚC 3D LÓ ĐẦU BÁM VÀO MÉP FORM */}
              <div className="absolute -top-14 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none transition-all duration-300">
                <div className="relative w-24 h-16">
                  {/* Tai gấu */}
                  <div className="absolute top-0 left-2 w-6 h-6 bg-slate-950 rounded-full" />
                  <div className="absolute top-0 right-2 w-6 h-6 bg-slate-950 rounded-full" />
                  {/* Đầu gấu */}
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-14 bg-white rounded-t-full border-2 border-slate-900 flex items-center justify-center gap-2 pt-2">
                    {/* Quầng mắt gấu */}
                    <div className="w-4 h-5 bg-slate-950 rounded-full flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-white rounded-full translate-x-0.5 -translate-y-0.5" />
                    </div>
                    {/* Mũi nhỏ */}
                    <div className="w-2.5 h-2 bg-slate-950 rounded-full" />
                    {/* Quầng mắt gấu */}
                    <div className="w-4 h-5 bg-slate-950 rounded-full flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-white rounded-full -translate-x-0.5 -translate-y-0.5" />
                    </div>
                  </div>
                  {/* Bàn tay gấu bám vào mép bảng */}
                  <div className="absolute bottom-[-6px] left-3 w-5 h-4 bg-slate-950 rounded-t-lg border border-white" />
                  <div className="absolute bottom-[-6px] right-3 w-5 h-4 bg-slate-950 rounded-t-lg border border-white" />
                </div>
              </div>

              {/* KHUNG FORM NỔI BẬT NỀN TRẮNG SÁNG VỚI ĐỘ NÉT RÕ RÀNG */}
              <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 sm:p-10 border-2 border-amber-400/60 shadow-[0_20px_50px_rgba(0,0,0,0.5)] space-y-6 relative z-10">
                
                <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setIsRegister(false)}
                    className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${
                      !isRegister 
                        ? 'bg-amber-500 text-white shadow-md font-black scale-[1.02]' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t('tabLogin')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRegister(true)}
                    className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${
                      isRegister 
                        ? 'bg-amber-500 text-white shadow-md font-black scale-[1.02]' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t('tabRegister')}
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 text-left">
                  {isRegister && (
                    <>
                      <div>
                        <label className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-1 block">{t('fullName')}</label>
                        <Input 
                          placeholder="..."
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          required
                          className="h-12 bg-slate-50 border-2 border-slate-200 text-slate-900 text-xs rounded-xl font-bold focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-1 block">{t('phone')}</label>
                        <Input 
                          placeholder="..."
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          required
                          className="h-12 bg-slate-50 border-2 border-slate-200 text-slate-900 text-xs rounded-xl font-bold focus:border-amber-500"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-1 block">{t('email')}</label>
                    <Input 
                      type="email"
                      placeholder="example@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-12 bg-slate-50 border-2 border-slate-200 text-slate-900 text-xs rounded-xl font-bold focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-1 block">{t('password')}</label>
                    <div className="relative">
                      <Input 
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="h-12 bg-slate-50 border-2 border-slate-200 text-slate-900 text-xs rounded-xl font-bold pr-10 focus:border-amber-500"
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-700"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {isRegister && (
                    <div>
                      <label className="text-xs font-extrabold text-slate-800 uppercase tracking-wider block mb-1">{t('confirmPass')}</label>
                      <Input 
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="h-12 bg-slate-50 border-2 border-slate-200 text-slate-900 text-xs rounded-xl font-bold focus:border-amber-500"
                      />
                    </div>
                  )}

                  {!isRegister && (
                    <div className="flex items-center justify-between text-xs pt-1">
                      <label className="flex items-center gap-2 cursor-pointer text-slate-700 font-bold">
                        <input 
                          type="checkbox" 
                          checked={rememberMe} 
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-slate-300 text-amber-500 w-4 h-4" 
                        />
                        {t('remember')}
                      </label>
                      <button 
                        type="button" 
                        onClick={() => setShowForgotModal(true)}
                        className="text-amber-600 font-bold hover:underline bg-transparent border-none cursor-pointer text-xs"
                      >
                        {t('forgot')}
                      </button>
                    </div>
                  )}

                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="w-full h-14 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-black text-sm rounded-2xl shadow-xl uppercase tracking-wider mt-2 border border-amber-300/40"
                  >
                    {isRegister ? t('btnRegister') : t('btnLogin')}
                  </Button>
                </form>

              </div>

            </div>
          </div>

        </div>

        {/* 🚀 NÚT XEM DANH SÁCH PHÒNG TRỌ NGAY Ở GIỮA */}
        <div className="relative z-20 w-full max-w-3xl my-8 px-4 transform hover:scale-105 transition-all duration-300">
          <Button 
            onClick={handleGuestExplore}
            className="w-full h-16 sm:h-20 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-black text-base sm:text-xl rounded-3xl shadow-[0_0_50px_rgba(245,158,11,0.8)] border-4 border-amber-300/80 flex items-center justify-center gap-4 tracking-wide"
          >
            <Building2 className="w-7 h-7 sm:w-9 sm:h-9 animate-bounce text-yellow-200" />
            <span>{t('explore')}</span>
            <ArrowRight className="w-7 h-7 sm:w-9 sm:h-9 text-yellow-200" />
          </Button>
        </div>

      </div>


      {/* --- PHẦN 2: BỘ SƯU TẬP ẢNH TĨNH ĐỘNG 8D (PHÓNG TO FULL CHIỀU CAO 85VH TRỰC QUAN SANG TRỌNG) --- */}
      <div id="gallery-section" className="w-full py-16 space-y-8 bg-slate-950 border-t border-slate-800">
        <div className="text-center space-y-2 px-4">
          <span className="bg-amber-500/20 text-amber-400 border border-amber-500/40 text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-wider backdrop-blur-md">
            {t('galleryBadge')}
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-white">{t('galleryTitle')}</h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            {t('gallerySub')}
          </p>
        </div>

        {/* PHÓNG TO CHIỀU CAO H-[85VH] ĐỂ TRÀN FULL MÀN HÌNH RẤT HOÀNH TRÁNG */}
        <div className="relative w-full h-[85vh] min-h-[550px] overflow-hidden bg-slate-950 shadow-[0_0_60px_rgba(0,0,0,0.8)] border-y border-white/10">
          {gallery8D.map((imgUrl, idx) => (
            <div
              key={idx}
              className={`absolute inset-0 transition-all duration-1000 ease-in-out transform ${
                idx === galleryIndex 
                  ? 'opacity-100 scale-100 rotate-0 z-20' 
                  : (idx === (galleryIndex + 1) % gallery8D.length)
                  ? 'opacity-60 scale-105 translate-x-4 z-10'
                  : 'opacity-0 scale-95 z-0'
              }`}
            >
              <img src={imgUrl} alt="8D Art Full Screen Widescreen" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/40" />
            </div>
          ))}

          <div className="absolute bottom-8 left-8 right-8 z-30 flex justify-between items-center text-white">
            <div className="flex items-center gap-2.5 bg-slate-900/90 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-white/20 shadow-xl">
              <Layers className="w-5 h-5 text-amber-400 animate-pulse" />
              <span className="text-xs font-black uppercase tracking-wider text-amber-300">8D Parallax Widescreen Fullscreen</span>
            </div>
            <div className="flex gap-2">
              {gallery8D.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-2.5 rounded-full transition-all ${i === galleryIndex ? 'w-12 bg-amber-400 shadow-[0_0_10px_#f59e0b]' : 'w-2.5 bg-white/40'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>


      {/* --- PHẦN 3: FOOTER CHÂN TRANG ĐẦY ĐỦ CHI NHÁNH & DỊCH 100% --- */}
      <footer className="w-full bg-slate-900 border-t border-slate-800 text-slate-300 pt-12 pb-8 px-4 sm:px-8 text-xs">
        <div className="max-w-7xl mx-auto space-y-10">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-b border-slate-800 pb-8">
            <div className="flex items-center gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold block uppercase">Brand</span>
                <strong className="text-sm font-black text-white">{t('footerBrand')}</strong>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold block uppercase">{t('footerHotline')}</span>
                <strong className="text-sm font-black text-amber-400 font-mono">02364856194</strong>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold block uppercase">{t('footerSupport')}</span>
                <strong className="text-xs font-bold text-slate-200">hotro@phongtrohub.com</strong>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <h4 className="font-black text-white text-xs uppercase tracking-wider">{t('companyTitle')}</h4>
              <p className="text-slate-400 leading-relaxed">📍 {t('address')}</p>
              <p className="text-slate-400">📞 (024) 3562 5939 - (024) 3562 5940</p>
            </div>

            <div className="space-y-2">
              <h4 className="font-black text-white text-xs uppercase tracking-wider">{t('guideTitle')}</h4>
              <ul className="space-y-1.5 text-slate-400 font-medium">
                <li><a href="#" className="hover:text-amber-400">{t('aboutUs')}</a></li>
                <li><a href="#" className="hover:text-amber-400">{t('pricing')}</a></li>
                <li><a href="#" className="hover:text-amber-400">{t('faq')}</a></li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-black text-white text-xs uppercase tracking-wider">{t('termsTitle')}</h4>
              <ul className="space-y-1.5 text-slate-400 font-medium">
                <li><a href="#" className="hover:text-amber-400">{t('postRules')}</a></li>
                <li><a href="#" className="hover:text-amber-400">{t('opRules')}</a></li>
                <li><a href="#" className="hover:text-amber-400">{t('terms')}</a></li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-black text-white text-xs uppercase tracking-wider">{t('langTitle')}</h4>
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between font-bold text-white">
                <span>🌐 {currentLang.toUpperCase()}</span>
                <span className="text-slate-400">▼</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
            <h4 className="font-black text-white text-xs uppercase tracking-wider border-b border-slate-800 pb-2">
              {t('branchesTitle')}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 text-[11px] leading-relaxed">
              <div>
                <p className="font-black text-white">{t('branchHcm')}</p>
                <p className="text-slate-400">{t('branchHcmAddr')}</p>
                <p className="text-amber-400 font-bold mt-1">Hotline: 1900 1881</p>
              </div>
              <div>
                <p className="font-black text-white">{t('branchHp')}</p>
                <p className="text-slate-400">{t('branchHpAddr')}</p>
                <p className="text-amber-400 font-bold mt-1">Hotline: 1900 1881</p>
              </div>
              <div>
                <p className="font-black text-white">{t('branchBd')}</p>
                <p className="text-slate-400">{t('branchBdAddr')}</p>
                <p className="text-amber-400 font-bold mt-1">Hotline: 1900 1881</p>
              </div>
              <div>
                <p className="font-black text-white">{t('branchDn')}</p>
                <p className="text-slate-400">{t('branchDnAddr')}</p>
                <p className="text-amber-400 font-bold mt-1">Hotline: 1900 1881</p>
              </div>
              <div>
                <p className="font-black text-white">{t('branchVt')}</p>
                <p className="text-slate-400">{t('branchVtAddr')}</p>
                <p className="text-amber-400 font-bold mt-1">Hotline: 1900 1881</p>
              </div>
              <div>
                <p className="font-black text-white">{t('branchNt')}</p>
                <p className="text-slate-400">{t('branchNtAddr')}</p>
                <p className="text-amber-400 font-bold mt-1">Hotline: 1900 1881</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-slate-400">
            <p>Copyright © 2024 - 2026 PhongTroHub.com.vn | Admin: Đàm Minh Hiếu</p>
            <span className="bg-red-600 text-white px-3 py-1 rounded-full text-[10px] uppercase font-bold">{t('registeredGov')}</span>
          </div>

        </div>
      </footer>

      {/* MODAL QUÊN MẬT KHẨU */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-7 max-w-md w-full shadow-2xl space-y-5 text-left text-white relative">
            <button onClick={() => setShowForgotModal(false)} className="absolute top-5 right-5 text-slate-400 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <KeyRound className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black">{t('forgotTitle')}</h3>
                <p className="text-xs text-slate-400">{t('forgotSub')}</p>
              </div>
            </div>
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
              <div>
                <Input 
                  placeholder="Email / Phone..." 
                  value={forgotEmailOrPhone}
                  onChange={(e) => setForgotEmailOrPhone(e.target.value)}
                  required
                  className="h-11 bg-slate-950 border-slate-800 text-white text-xs rounded-xl font-semibold"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowForgotModal(false)} className="flex-1 h-11 border-slate-800 text-slate-300 bg-slate-950 font-bold text-xs rounded-xl hover:bg-slate-800">
                  {t('btnCancel')}
                </Button>
                <Button type="submit" className="flex-1 h-11 bg-amber-500 hover:bg-amber-600 text-white font-black text-xs rounded-xl shadow-md">
                  {t('btnSendReq')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}