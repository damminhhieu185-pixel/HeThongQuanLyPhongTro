'use client';

import { useState, useEffect, useRef } from 'react';
import { getSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  MapPin, 
  ArrowLeft, 
  Heart, 
  Wifi,
  LogOut,
  Coins,
  Zap,
  SlidersHorizontal,
  CreditCard,
  QrCode,
  Banknote,
  Upload,
  Trash2,
  ArrowRight,
  Navigation,
  Compass,
  Repeat,
  Users,
  PenTool,
  Bot,
  Send,
  X,
  PlusCircle,
  PhoneCall,
  FileText,
  Globe,
  RotateCcw,
  Building2
} from 'lucide-react';
import { ToaNha } from '@/types';
import { toast } from 'sonner';

const ADMIN_INFO = {
  hoTen: 'Đàm Minh Hiếu',
  soDienThoai: '0374517757',
  nganHang: 'BIDV',
  stk: '4330677533',
  qrImage: '/qr-bidv.jpg',
  vanPhong: 'Văn phòng Quản lý PHONGTROHUB',
  noiLuuTru: 'Số 296 Đường Cầu Diễn, Phố Nhổn, Phường Từ Liêm, Hà Nội',
};

const CITIES_5 = [
  { value: 'all', label: 'Tất cả khu vực (5 TP lớn)' },
  { value: 'hcm', label: 'TP. Hồ Chí Minh' },
  { value: 'hanoi', label: 'Hà Nội' },
  { value: 'haiphong', label: 'Hải Phòng' },
  { value: 'cantho', label: 'Cần Thơ' },
  { value: 'danang', label: 'Đà Nẵng' },
];

const detectCityKey = (phong: any): string => {
  const toaNhaText =
    typeof phong.toaNha === 'object' && phong.toaNha
      ? `${phong.toaNha.tenToaNha || ''} ${phong.toaNha.diaChi || ''}`
      : String(phong.toaNha || '');
  const raw = `${phong.thanhPho || ''} ${phong.khuVuc || ''} ${phong.diaChi || ''} ${toaNhaText}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (raw.includes('ho chi minh') || raw.includes('tphcm') || raw.includes('hcm') || raw.includes('sai gon')) {
    return 'hcm';
  }
  if (raw.includes('ha noi') || raw.includes('hanoi') || raw.includes('cau dien') || raw.includes('nhon')) {
    return 'hanoi';
  }
  if (raw.includes('hai phong') || raw.includes('haiphong')) {
    return 'haiphong';
  }
  if (raw.includes('can tho') || raw.includes('cantho') || raw.includes('ninh kieu')) {
    return 'cantho';
  }
  if (raw.includes('da nang') || raw.includes('danang')) {
    return 'danang';
  }
  return 'other';
};

// Danh sách ngôn ngữ
const languages50 = [
  { code: 'vi', name: '🇻🇳 Tiếng Việt' },
  { code: 'en', name: '🇬🇧 English' },
  { code: 'zh', name: '🇨🇳 中文' },
  { code: 'ja', name: '🇯🇵 日本語' },
  { code: 'ko', name: '🇰🇷 한국어' },
  { code: 'fr', name: '🇫🇷 Français' },
  { code: 'de', name: '🇩🇪 Deutsch' },
  { code: 'es', name: '🇪🇸 Español' },
  { code: 'ru', name: '🇷🇺 Русский' },
  { code: 'th', name: '🇹🇭 ไทย' }
];

// Từ điển đa ngôn ngữ cho trang Khách Hàng
const i18nDict: Record<string, Record<string, string>> = {
  vi: {
    slogan: 'Uy tín - Chất lượng - Minh bạch',
    navExplore: 'Khám phá phòng',
    navPass: 'Pass phòng',
    navShare: 'Tìm ở ghép',
    navGps: 'Bản đồ GPS',
    navSaved: 'Đã lưu',
    navHistory: 'Lịch sử',
    navTerms: 'Điều khoản & Hợp đồng',
    navContact: 'Liên hệ',
    vipTenant: 'Khách thuê VIP',
    logout: 'Đăng xuất khỏi hệ thống',
    loggingOut: 'Đang đăng xuất...',
    accountSettings: 'Cài Đặt Tài Khoản Cá Nhân',
    accountDesc: 'Thay đổi tên hiển thị theo ý muốn và cài đặt số tài khoản ngân hàng nhận lại tiền cọc.',
    changeAvatar: 'Tải ảnh đại diện mới',
    fullNameLabel: 'Họ và tên hiển thị',
    phoneLabel: 'Số điện thoại cá nhân',
    bankAccountLabel: 'Số tài khoản ngân hàng nhận lại tiền cọc',
    saveAccountBtn: 'Lưu Thông Tin Tài Khoản',
    termsTitle: 'ĐIỀU KHOẢN HỢP ĐỒNG THUÊ PHÒNG',
    termsBadge: 'Văn Bản Pháp Lý Hợp Đồng',
    termsSub: 'Toàn bộ quy định, quyền hạn và trách nhiệm ràng buộc hợp pháp giữa Bên Thuê & Bên Cho Thuê.',
    passTitle: 'Pass Phòng Trọ Giá Rẻ (Chính Chủ)',
    passBadge: 'Sàn Sang Nhượng Trực Tiếp',
    passSub: 'Thuê lại phòng trọ giá ưu đãi từ người cũ sang nhượng lại mà không cần qua trung gian.',
    postPassBtn: 'Đăng Bài Pass Phòng',
    shareTitle: 'Tìm Bạn Ở Ghép Chia Đôi Chi Phí',
    shareBadge: 'Cộng Đồng Trọ Văn Minh',
    shareSub: 'Kết nối với những người bạn cùng phòng lý tưởng, hòa đồng và lịch sự.',
    postShareBtn: 'Đăng Tin Tìm Ở Ghép',
    gpsTitle: 'Bản Đồ Vị Trí Phòng Trọ & Văn Phòng Admin',
    gpsBadge: 'Hệ thống Định vị GPS',
    gpsSub: 'Xác định tọa độ chính xác, chỉ đường trực tiếp qua Google Maps tới từng phòng trọ.',
    payHistoryTitle: 'Lịch Sử Thanh Toán Phòng Trọ',
    payHistorySub: 'Danh sách lưu trữ các hóa đơn đã thanh toán của bạn.',
    clearAllHistory: 'Xóa tất cả lịch sử',
    contactAdminTitle: 'Liên Hệ Admin Đàm Minh Hiếu',
    contactAdminSub: 'Giải đáp thông tin thủ tục và tiếp nhận xử lý phòng trọ trực tiếp.',
    payNow: 'THANH TOÁN NGAY',
    payBtn: 'THANH TOÁN',
    detailsBtn: 'CHI TIẾT',
    backToList: 'Quay lại danh sách phòng',
    serviceCosts: 'CHI PHÍ DỊCH VỤ HÀNG THÁNG',
    electricity: 'Tiền điện',
    water: 'Tiền nước',
    wifi: 'Tiền Wifi',
    serviceFee: 'Dịch vụ chung',
    filterTitle: 'Bộ lọc căn hộ thông minh',
    showing: 'Hiển thị',
    rooms: 'phòng',
    allBuildings: 'Tất cả tòa nhà',
    allStatuses: 'Tất cả trạng thái',
    availableRooms: 'Phòng trống',
    rentedRooms: 'Đang cho thuê',
    month: 'tháng',
    viewImages: 'Xem hình ảnh',
    noRoomsFound: 'Không tìm thấy phòng trọ phù hợp tiêu chí.'
  },
  en: {
    slogan: 'Prestige - Quality - Transparency',
    navExplore: 'Explore Rooms',
    navPass: 'Pass Room',
    navShare: 'Find Roommate',
    navGps: 'GPS Map',
    navSaved: 'Saved',
    navHistory: 'History',
    navTerms: 'Terms & Contract',
    navContact: 'Contact',
    vipTenant: 'VIP Tenant',
    logout: 'Sign out',
    loggingOut: 'Signing out...',
    accountSettings: 'Personal Account Settings',
    accountDesc: 'Update display name and bank account for deposit refund.',
    changeAvatar: 'Upload New Avatar',
    fullNameLabel: 'Display Name',
    phoneLabel: 'Phone Number',
    bankAccountLabel: 'Bank Account Number for Deposit Refund',
    saveAccountBtn: 'Save Account Info',
    termsTitle: 'ROOM LEASE CONTRACT TERMS',
    termsBadge: 'Legal Contract Document',
    termsSub: 'Full regulations, rights, and legal responsibilities between Tenant & Landlord.',
    passTitle: 'Cheap Room Pass (Direct Owner)',
    passBadge: 'Direct Transfer Market',
    passSub: 'Rent room at discount from previous tenant without middleman.',
    postPassBtn: 'Post Pass Room',
    shareTitle: 'Find Roommate to Split Costs',
    shareBadge: 'Civilized Rental Community',
    shareSub: 'Connect with ideal, sociable, and polite roommates.',
    postShareBtn: 'Post Roommate Search',
    gpsTitle: 'Room Locations & Admin Office Map',
    gpsBadge: 'GPS Positioning System',
    gpsSub: 'Exact coordinates with Google Maps direct navigation to each room.',
    payHistoryTitle: 'Rental Payment History',
    payHistorySub: 'List of all your paid invoices.',
    clearAllHistory: 'Clear All History',
    contactAdminTitle: 'Contact Admin Dam Minh Hieu',
    contactAdminSub: 'Direct support for room procedures and inquiries.',
    payNow: 'PAY NOW',
    payBtn: 'PAY',
    detailsBtn: 'DETAILS',
    backToList: 'Back to Room List',
    serviceCosts: 'MONTHLY SERVICE COSTS',
    electricity: 'Electricity',
    water: 'Water',
    wifi: 'Wifi',
    serviceFee: 'Common Service',
    filterTitle: 'Smart Apartment Filter',
    showing: 'Showing',
    rooms: 'rooms',
    allBuildings: 'All Buildings',
    allStatuses: 'All Statuses',
    availableRooms: 'Available Rooms',
    rentedRooms: 'Rented Rooms',
    month: 'month',
    viewImages: 'View Images',
    noRoomsFound: 'No rooms matching your criteria.'
  }
};

export default function TrangKhachHangPage() {
  const [sessionUser, setSessionUser] = useState<{
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    avatar?: string | null;
  } | null>(null);
  const [currentLang, setCurrentLang] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('phongtro_lang') || 'vi';
    }
    return 'vi';
  });

  useEffect(() => {
    const handleStorageChange = () => {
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
    const langObj = i18nDict[currentLang] || i18nDict['vi'];
    return langObj[key] || i18nDict['vi'][key] || key;
  };

  const [phongList, setPhongList] = useState<any[]>([]);
  const [toaNhaList, setToaNhaList] = useState<ToaNha[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [gpsSearchTerm, setGpsSearchTerm] = useState('');
  const [selectedToaNha, setSelectedToaNha] = useState('all');
  const [selectedTrangThai, setSelectedTrangThai] = useState('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<'all' | 'under3' | '3to5' | '5to10' | 'above10'>('all');
  const [areaRange, setAreaRange] = useState<'all' | 'under20' | '20to35' | '35to50' | 'above50'>('all');

  const [selectedPhong, setSelectedPhong] = useState<any | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const scrollPositionRef = useRef(0);

  const [activeTab, setActiveTab] = useState<'danh-sach' | 'pass-phong' | 'o-ghep' | 'ban-do' | 'yeu-thich' | 'tai-khoan' | 'lich-su-thanh-toan' | 'dieu-khoan' | 'lien-he'>('danh-sach');
  
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [viewHistory, setViewHistory] = useState<string[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);

  const [passPhongList] = useState<any[]>([
    {
      id: 'PASS01',
      maPhong: 'CTA102',
      giaGoc: 3200000,
      giaPass: 2800000,
      lyDo: 'Chuyển công tác gấp vào Đà Nẵng, cần pass lại hợp đồng còn 6 tháng',
      tenChuCu: 'Nguyễn Văn Minh',
      sdt: '0988776655',
      dienTich: 30,
      toaNha: 'Tòa nhà Cầu Diễn'
    }
  ]);

  const [oGhepList] = useState<any[]>([
    {
      id: 'OG01',
      maPhong: 'CTA205',
      nganSach: '1.500.000đ/người',
      gioiTinh: 'Nam/Nữ đều được',
      tieuChi: 'Sạch sẽ, hòa đồng, không hút thuốc, sinh viên hoặc người đi làm',
      tenNguoiDang: 'Lê Hoàng Nam',
      sdt: '0912345678',
      moTa: 'Phòng đã có sẵn điều hòa, nóng lạnh, tủ quần áo, vào ở ngay!'
    }
  ]);

  const [avatarUrl, setAvatarUrl] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80');
  const [userCoins] = useState(150);
  const [profileForm, setProfileForm] = useState({ 
    hoTen: '', 
    soDienThoai: '', 
    soTaiKhoanNganHang: '',
  });

  const fetchPaymentHistory = async (userEmail?: string | null) => {
    if (!userEmail) {
      setPaymentHistory([]);
      return;
    }
    try {
      const res = await fetch(`/api/khach-hang/lich-su?email=${encodeURIComponent(userEmail)}`);
      if (res.ok) {
        const result = await res.json();
        if (result.success && Array.isArray(result.data)) {
          setPaymentHistory(result.data);
          return;
        }
      }
    } catch (e) {}
    setPaymentHistory([]);
  };

  useEffect(() => {
    fetchPaymentHistory(sessionUser?.email);
    fetchPhong();
    fetchToaNha();
  }, [sessionUser?.email]);

  useEffect(() => {
    const directProfileRaw = localStorage.getItem('phongtro_profile');
    if (directProfileRaw) {
      try {
        const parsed = JSON.parse(directProfileRaw);
        if (parsed.hoTen || parsed.email) {
          setSessionUser({
            name: parsed.hoTen || '',
            email: parsed.email || '',
            phone: parsed.soDienThoai || '',
            avatar: parsed.avatarUrl || '',
          });
          setProfileForm({
            hoTen: parsed.hoTen || '',
            soDienThoai: parsed.soDienThoai || '',
            soTaiKhoanNganHang: parsed.soTaiKhoanNganHang || '',
          });
          if (parsed.avatarUrl) setAvatarUrl(parsed.avatarUrl);
          return;
        }
      } catch (e) {}
    }

    getSession().then((session) => {
      const user = session?.user as typeof sessionUser;
      setSessionUser(user || null);

      const profileKey = user?.email
        ? `phongtro_profile_${user.email}`
        : 'phongtro_profile';
      const savedProfile = localStorage.getItem(profileKey);
      if (savedProfile) {
        try {
          const parsed = JSON.parse(savedProfile);
          setProfileForm({
            hoTen: parsed.hoTen || user?.name || '',
            soDienThoai: parsed.soDienThoai || user?.phone || '',
            soTaiKhoanNganHang: parsed.soTaiKhoanNganHang || '',
          });
          if (parsed.avatarUrl) setAvatarUrl(parsed.avatarUrl);
          return;
        } catch (e) {}
      }

      if (user) {
        setProfileForm({
          hoTen: user.name || '',
          soDienThoai: user.phone || '',
          soTaiKhoanNganHang: '',
        });
        if (user.avatar) setAvatarUrl(user.avatar);
      }
    });
  }, []);

  useEffect(() => {
    localStorage.setItem('phongtro_payments', JSON.stringify(paymentHistory));
  }, [paymentHistory]);

  useEffect(() => {
    if (!profileForm.hoTen && !profileForm.soDienThoai && !profileForm.soTaiKhoanNganHang) return;
    const profileKey = sessionUser?.email
      ? `phongtro_profile_${sessionUser.email}`
      : 'phongtro_profile';
    localStorage.setItem(profileKey, JSON.stringify({
      ...profileForm,
      avatarUrl
    }));
  }, [profileForm, avatarUrl, sessionUser?.email]);

  // MODAL THANH TOÁN & HỢP ĐỒNG KÝ TAY GÓC DƯỚI BÊN PHẢI
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingPhong, setBookingPhong] = useState<any | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'qr' | 'card' | 'cash'>('qr');
  const [paymentStep, setPaymentStep] = useState<1 | 2>(1);

  const [cardForm, setCardForm] = useState({
    loaiThe: 'Visa',
    soThe: '',
    tenChuThe: '',
    exp: '',
    cvv: ''
  });
  const [cardError, setCardError] = useState('');

  // Canvas ký tay
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [hasSigned, setHasSigned] = useState(false);

  // CHATBOT AI
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState<any[]>([
    { sender: 'bot', text: 'Xin chào! Tôi là Trợ Lý AI của PhongTroHub. Bạn cần hỗ trợ thông tin phòng trọ, giá dịch vụ, điều khoản hợp đồng hay câu hỏi nào khác không?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateRandomChiPhiDichVu = (diaChi: string = '', index: number = 0) => {
    const isBigCity = diaChi.includes('Hà Nội') || diaChi.includes('HCM') || diaChi.includes('Đà Nẵng');
    const bangGiaDien = isBigCity ? [3800, 4000, 4200] : [3000, 3500];
    const bangGiaNuoc = isBigCity ? ['35k/m³', '100k/người'] : ['25k/m³', '80k/người'];
    const bangGiaWifi = ['50k/phòng', '100k/phòng', 'Miễn phí'];
    const bangPhiDichVu = ['150k (Rác, Thang máy)', '200k (Vệ sinh & Xe)', '100k (Vệ sinh)'];

    return {
      tiendien: bangGiaDien[index % bangGiaDien.length],
      tiennuoc: bangGiaNuoc[index % bangGiaNuoc.length],
      tienwifi: bangGiaWifi[index % bangGiaWifi.length],
      phidichvu: bangPhiDichVu[index % bangPhiDichVu.length]
    };
  };

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, showChatbot]);

  const fetchPhong = async () => {
    try {
      const params = new URLSearchParams();
      params.append('limit', '500');
      if (selectedToaNha && selectedToaNha !== 'all') params.append('toaNha', selectedToaNha);
      if (selectedTrangThai && selectedTrangThai !== 'all') params.append('trangThai', selectedTrangThai);
      
      const response = await fetch(`/api/phong-public?${params.toString()}`);
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const danhSachPhongFull = result.data.map((p: any, idx: number) => ({
            ...p,
            chiPhi: generateRandomChiPhiDichVu(p.diaChi || (typeof p.toaNha === 'object' ? p.toaNha.tenToaNha : ''), idx),
            gps: {
              lat: 21.054 + (idx * 0.0012),
              lng: 105.735 + (idx * 0.0015),
              googleMapUrl: `https://maps.google.com/?q=21.054,105.735`
            }
          }));
          setPhongList(danhSachPhongFull);
        }
      }
    } catch (error) {
      toast.error('Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const fetchToaNha = async () => {
    try {
      const response = await fetch('/api/toa-nha-public');
      if (response.ok) {
        const result = await response.json();
        if (result.success) setToaNhaList(result.data);
      }
    } catch (error) {}
  };

  const handleSignOut = async () => {
    setIsLoggingOut(true);
    toast.loading(t('loggingOut'));
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });
    setTimeout(() => {
      window.location.href = '/';
    }, 600);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setAvatarUrl(imageUrl);
      toast.success("Thay đổi ảnh đại diện thành công!");
    }
  };

  const handleDeleteSinglePayment = (id: string) => {
    setPaymentHistory(prev => prev.filter(item => item.id !== id));
    toast.success("Đã xóa lịch sử thanh toán này!");
  };

  const handleClearAllPaymentHistory = () => {
    setPaymentHistory([]);
    toast.success("Đã dọn dẹp sạch toàn bộ lịch sử thanh toán!");
  };

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlist((prev) => {
      const updated = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      toast.success(prev.includes(id) ? 'Đã bỏ lưu phòng' : 'Đã lưu phòng vào yêu thích');
      return updated;
    });
  };

  const openRoomDetails = (phong: any) => {
    scrollPositionRef.current = window.scrollY;
    setSelectedPhong(phong);
    setShowDetails(true);
    setSelectedImageIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!viewHistory.includes(phong._id)) setViewHistory(prev => [phong._id, ...prev]);
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
    setTimeout(() => {
      window.scrollTo({ top: scrollPositionRef.current, behavior: 'instant' });
    }, 0);
  };

  const openPaymentModal = (phong: any) => {
    setBookingPhong(phong);
    setPaymentMethod('qr');
    setPaymentStep(1);
    setCardError('');
    setHasSigned(false);
    setShowBookingModal(true);
  };

  const formatCardNumber = (val: string) =>
    val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const formatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
  };

  useEffect(() => {
    if (showBookingModal && paymentStep === 2) {
      const timer = setTimeout(() => initCanvas(), 50);
      return () => clearTimeout(timer);
    }
  }, [showBookingModal, paymentStep]);

  const handleProceedCardToContract = () => {
    const digits = cardForm.soThe.replace(/\s/g, '');
    if (digits.length < 16) {
      setCardError('Vui lòng nhập đủ 16 số thẻ Visa/Mastercard.');
      return;
    }
    if (!cardForm.tenChuThe.trim() || cardForm.exp.length < 5 || cardForm.cvv.length < 3) {
      setCardError('Vui lòng nhập đầy đủ Tên chủ thẻ, Hạn dùng (MM/YY) và CVV.');
      return;
    }
    setCardError('');
    setHasSigned(false);
    setPaymentStep(2);
  };

  const getCanvasPoint = (e: any) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDrawing = (e: any) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    isDrawingRef.current = true;
    const { x, y } = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: any) => {
    if (!isDrawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasSigned(true);
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    initCanvas();
    setHasSigned(false);
  };

  const handleConfirmContractPayment = async () => {
    if (!hasSigned) {
      toast.error('Vui lòng ký tên vào góc dưới bên phải tờ hợp đồng trước khi hoàn tất!');
      return;
    }
    if (!bookingPhong) return;

    try {
      const savedProfileRaw = localStorage.getItem('phongtro_profile');
      const savedProfile = savedProfileRaw ? JSON.parse(savedProfileRaw) : {};
      const res = await fetch('/api/khach-hang/ky-hop-dong', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phongId: bookingPhong._id,
          maPhong: bookingPhong.maPhong,
          hoTen: profileForm.hoTen || savedProfile.hoTen,
          soDienThoai: profileForm.soDienThoai || savedProfile.soDienThoai,
          email: sessionUser?.email || savedProfile.email || '',
        }),
      });
      const resData = await res.json();
      if (!res.ok || !resData.success) {
        toast.error(resData.message || 'Phòng này đã có người thuê, không thể thuê lại!');
        fetchPhong();
        return;
      }
      fetchPhong();
    } catch (e) {
      console.error('Lỗi cập nhật hợp đồng:', e);
      toast.error('Có lỗi xảy ra khi ký hợp đồng, vui lòng thử lại!');
      return;
    }

    const pMethodText =
      paymentMethod === 'qr'
        ? `Chuyển khoản QR ${ADMIN_INFO.nganHang} (${ADMIN_INFO.hoTen} - ${ADMIN_INFO.stk})`
        : `Thẻ ${cardForm.loaiThe} (•••• ${cardForm.soThe.replace(/\s/g, '').slice(-4)})`;

    const newRecord = {
      id: `HD${Date.now().toString().slice(-4)}`,
      maPhong: bookingPhong.maPhong,
      soTien: bookingPhong.giaThue,
      ngay: new Date().toLocaleDateString('vi-VN'),
      phuongThuc: pMethodText,
      trangThai: 'Thành công (Đã Ký HĐ)'
    };
    setPaymentHistory([newRecord, ...paymentHistory]);
    toast.success(`Đã ký hợp đồng và ghi nhận thanh toán phòng ${bookingPhong.maPhong}!`);
    setShowBookingModal(false);
  };

  const handleConfirmCashInfo = () => {
    if (!bookingPhong) return;
    const newRecord = {
      id: `HD${Date.now().toString().slice(-4)}`,
      maPhong: bookingPhong.maPhong,
      soTien: bookingPhong.giaThue,
      ngay: new Date().toLocaleDateString('vi-VN'),
      phuongThuc: `Tiền mặt tại văn phòng (${ADMIN_INFO.soDienThoai})`,
      trangThai: 'Chờ thanh toán tiền mặt'
    };
    setPaymentHistory([newRecord, ...paymentHistory]);
    toast.success(`Đã lưu thông tin văn phòng & SĐT Admin cho phòng ${bookingPhong.maPhong}.`);
    setShowBookingModal(false);
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    const newMessages = [...chatMessages, { sender: 'user', text: userMsg }];
    setChatMessages(newMessages);
    setChatInput('');

    setTimeout(() => {
      let botResponse = "Tôi đã hiểu thắc mắc của bạn! Bạn cần thông tin gì thêm về các phòng trọ hay dịch vụ bên PhongTroHub không?";
      const lower = userMsg.toLowerCase();

      if (lower.includes('giá') || lower.includes('tiền')) {
        botResponse = `Giá thuê các phòng dao động từ 2.300.000đ đến hơn 5.000.000đ/tháng. Điện trung bình 3.800đ/số, nước 35k/m³.`;
      } else if (lower.includes('điều khoản') || lower.includes('hợp đồng')) {
        botResponse = `Hợp đồng bao gồm 5 điều khoản chính về quyền nghĩa vụ bên thuê/cho thuê, đặt cọc, thanh toán và chấm dứt hợp đồng.`;
      } else if (lower.includes('admin') || lower.includes('hiếu') || lower.includes('liên hệ')) {
        botResponse = `Admin hệ thống là ${ADMIN_INFO.hoTen}. Hotline: ${ADMIN_INFO.soDienThoai}, Văn phòng tại ${ADMIN_INFO.noiLuuTru}.`;
      }

      setChatMessages([...newMessages, { sender: 'bot', text: botResponse }]);
    }, 500);
  };

  const filteredPhong = phongList.filter(phong => {
    const matchSearch = phong.maPhong.toLowerCase().includes(searchTerm.toLowerCase()) ||
      phong.moTa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (typeof phong.toaNha === 'object' && phong.toaNha && (phong.toaNha as any).tenToaNha?.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchToaNha = !selectedToaNha || selectedToaNha === 'all' || (typeof phong.toaNha === 'object' ? (phong.toaNha as any)._id === selectedToaNha : phong.toaNha === selectedToaNha);
    const matchTrangThai = !selectedTrangThai || selectedTrangThai === 'all' || phong.trangThai === selectedTrangThai;

    let matchPrice = true;
    const gia = Number(phong.giaThue || 0);
    if (priceRange === 'under3') matchPrice = gia < 3000000;
    else if (priceRange === '3to5') matchPrice = gia >= 3000000 && gia <= 5000000;
    else if (priceRange === '5to10') matchPrice = gia > 5000000 && gia <= 10000000;
    else if (priceRange === 'above10') matchPrice = gia > 10000000;

    let matchArea = true;
    const dienTich = Number(phong.dienTich || 0);
    if (areaRange === 'under20') matchArea = dienTich < 20;
    else if (areaRange === '20to35') matchArea = dienTich >= 20 && dienTich <= 35;
    else if (areaRange === '35to50') matchArea = dienTich > 35 && dienTich <= 50;
    else if (areaRange === 'above50') matchArea = dienTich > 50;

    const matchCity = selectedCity === 'all' || detectCityKey(phong) === selectedCity;

    const matchTab = activeTab === 'yeu-thich' ? wishlist.includes(phong._id!) : true;

    return matchSearch && matchToaNha && matchTrangThai && matchPrice && matchArea && matchCity && matchTab;
  });

  const filteredGpsPhong = phongList.filter(phong => {
    const query = gpsSearchTerm.toLowerCase();
    const tenToaNha = typeof phong.toaNha === 'object' && phong.toaNha ? (phong.toaNha as any).tenToaNha?.toLowerCase() : '';
    return phong.maPhong.toLowerCase().includes(query) ||
      phong.tang.toString().includes(query) ||
      tenToaNha.includes(query) ||
      phong.moTa?.toLowerCase().includes(query);
  });

  const formatCurrency = (amount: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

  if (isLoggingOut) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-700 font-sans">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-3"></div>
        <span className="text-sm font-black tracking-wider text-slate-900 uppercase">{t('loggingOut')}</span>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-700 font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-bold tracking-wider text-amber-600 uppercase">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf9f6] text-slate-900 font-sans pb-24 selection:bg-amber-400 selection:text-slate-900 relative">
      
      {/* HEADER */}
      <header className="bg-white/90 backdrop-blur-md border-b border-amber-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-400 flex items-center justify-center font-black text-white text-xl shadow-md shadow-amber-500/20">
              PT
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-slate-900 block">PHONGTRO<span className="text-amber-500">HUB</span></span>
              <span className="text-[10px] text-amber-600 font-extrabold tracking-widest uppercase">{t('slogan')}</span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-1 bg-amber-50/60 p-1.5 rounded-2xl border border-amber-100 overflow-x-auto">
            <button
              onClick={() => { setActiveTab('danh-sach'); setShowDetails(false); }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'danh-sach' ? 'bg-white text-slate-900 shadow-sm font-black border border-amber-200' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('navExplore')}
            </button>
            <button
              onClick={() => { setActiveTab('pass-phong'); setShowDetails(false); }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                activeTab === 'pass-phong' ? 'bg-white text-slate-900 shadow-sm font-black border border-amber-200' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Repeat className="w-3.5 h-3.5 text-amber-500" /> {t('navPass')}
            </button>
            <button
              onClick={() => { setActiveTab('o-ghep'); setShowDetails(false); }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                activeTab === 'o-ghep' ? 'bg-white text-slate-900 shadow-sm font-black border border-amber-200' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-blue-500" /> {t('navShare')}
            </button>
            <button
              onClick={() => { setActiveTab('ban-do'); setShowDetails(false); }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                activeTab === 'ban-do' ? 'bg-white text-slate-900 shadow-sm font-black border border-amber-200' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Navigation className="w-3.5 h-3.5 text-amber-500" /> {t('navGps')}
            </button>
            <button
              onClick={() => { setActiveTab('yeu-thich'); setShowDetails(false); }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                activeTab === 'yeu-thich' ? 'bg-white text-slate-900 shadow-sm font-black border border-amber-200' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${activeTab === 'yeu-thich' ? 'fill-rose-500 text-rose-500' : ''}`} /> {t('navSaved')} ({wishlist.length})
            </button>
            <button
              onClick={() => setActiveTab('lich-su-thanh-toan')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'lich-su-thanh-toan' ? 'bg-white text-slate-900 shadow-sm font-black border border-amber-200' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('navHistory')}
            </button>
            <button
              onClick={() => setActiveTab('dieu-khoan')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                activeTab === 'dieu-khoan' ? 'bg-white text-slate-900 shadow-sm font-black border border-amber-200' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-amber-600" /> {t('navTerms')}
            </button>
            <button
              onClick={() => setActiveTab('lien-he')}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'lien-he' ? 'bg-white text-slate-900 shadow-sm font-black border border-amber-200' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('navContact')}
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-2xl border border-slate-200 shadow-xs">
              <Globe className="w-4 h-4 text-amber-500" />
              <select 
                value={currentLang}
                onChange={(e) => handleLangChange(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer"
              >
                {languages50.map((lang) => (
                  <option key={lang.code} value={lang.code}>{lang.name}</option>
                ))}
              </select>
            </div>

            <div className="hidden sm:flex items-center gap-2 bg-amber-50 border border-amber-200 px-3.5 py-1.5 rounded-2xl">
              <Coins className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-black text-amber-600">{userCoins} ĐT</span>
            </div>

            <div 
              onClick={() => setActiveTab('tai-khoan')}
              className="flex items-center gap-3 cursor-pointer p-1.5 pl-3.5 rounded-2xl bg-white border border-slate-200 hover:border-amber-400 transition shadow-xs"
              title="Cài đặt tài khoản"
            >
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-slate-900 leading-tight">{profileForm.hoTen}</p>
                <p className="text-[10px] text-amber-600 font-bold">{t('vipTenant')}</p>
              </div>
              <img src={avatarUrl} alt="Avatar" className="w-9 h-9 rounded-xl object-cover ring-2 ring-amber-400/80 shadow-xs" />
            </div>

            <button 
              onClick={handleSignOut}
              className="p-2.5 rounded-2xl bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition shadow-xs"
              title={t('logout')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <div className="w-full">
          
          {activeTab === 'tai-khoan' ? (
            <div className="max-w-3xl mx-auto bg-white border border-slate-200/80 rounded-3xl p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl font-black text-slate-900">{t('accountSettings')}</h2>
                <p className="text-xs text-slate-500 mt-1">{t('accountDesc')}</p>
              </div>

              <div className="flex items-center gap-5 p-5 rounded-2xl bg-amber-50/40 border border-amber-100">
                <img src={avatarUrl} alt="Avatar" className="w-16 h-16 rounded-2xl object-cover ring-4 ring-amber-400/60 shadow-md" />
                <div>
                  <input type="file" ref={fileInputRef} onChange={handleAvatarChange} accept="image/*" className="hidden" />
                  <Button onClick={() => fileInputRef.current?.click()} className="bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs h-10 border border-slate-200 rounded-xl shadow-xs">
                    <Upload className="w-3.5 h-3.5 mr-2 text-amber-500" /> {t('changeAvatar')}
                  </Button>
                </div>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); toast.success("Đã cập nhật tên hiển thị thành công!"); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 mb-1.5 block">{t('fullNameLabel')}</label>
                    <Input 
                      value={profileForm.hoTen} 
                      onChange={(e) => setProfileForm({ ...profileForm, hoTen: e.target.value })}
                      className="h-11 bg-white border-slate-200 text-slate-900 text-xs rounded-xl font-semibold focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 mb-1.5 block">{t('phoneLabel')}</label>
                    <Input 
                      value={profileForm.soDienThoai} 
                      onChange={(e) => setProfileForm({ ...profileForm, soDienThoai: e.target.value })}
                      className="h-11 bg-white border-slate-200 text-slate-900 text-xs rounded-xl font-semibold focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1.5 block">{t('bankAccountLabel')}</label>
                  <Input 
                    placeholder="Nhập số tài khoản..."
                    value={profileForm.soTaiKhoanNganHang} 
                    onChange={(e) => setProfileForm({ ...profileForm, soTaiKhoanNganHang: e.target.value })}
                    className="h-11 bg-white border-slate-200 text-slate-900 text-xs rounded-xl font-semibold focus:border-amber-500"
                  />
                </div>

                <Button type="submit" className="bg-amber-500 hover:bg-amber-600 text-white font-black text-xs h-11 px-8 rounded-xl shadow-md">
                  {t('saveAccountBtn')}
                </Button>
              </form>
            </div>
          ) : activeTab === 'dieu-khoan' ? (
            <div className="max-w-4xl mx-auto bg-white border border-slate-200/80 rounded-3xl p-8 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-5">
                <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">{t('termsBadge')}</span>
                <h2 className="text-2xl font-black text-slate-900 mt-2">{t('termsTitle')}</h2>
                <p className="text-xs text-slate-500 mt-1">{t('termsSub')}</p>
              </div>

              <div className="space-y-6 text-xs text-slate-800 leading-relaxed">
                <div className="bg-amber-50/50 border border-amber-200/60 p-5 rounded-2xl space-y-2">
                  <h3 className="font-black text-amber-900 text-sm uppercase flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-amber-500 text-white flex items-center justify-center text-xs font-black">1</span> 
                    BÊN CHO THUÊ (Chủ nhà):
                  </h3>
                  <ul className="list-disc pl-5 space-y-1.5 font-medium text-slate-700">
                    <li>Cung cấp phòng ở đầy đủ tiện nghi theo thỏa thuận.</li>
                    <li>Đảm bảo an ninh, an toàn cho khách thuê.</li>
                    <li>Bảo trì, sửa chữa các hư hỏng do hao mòn tự nhiên.</li>
                  </ul>
                </div>

                <div className="bg-blue-50/50 border border-blue-200/60 p-5 rounded-2xl space-y-2">
                  <h3 className="font-black text-blue-900 text-sm uppercase flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs font-black">2</span> 
                    BÊN THUÊ (Khách thuê):
                  </h3>
                  <ul className="list-disc pl-5 space-y-1.5 font-medium text-slate-700">
                    <li>Thanh toán đúng hạn tiền thuê và các chi phí khác.</li>
                    <li>Sử dụng phòng đúng mục đích, giữ gìn vệ sinh.</li>
                    <li>Không được cải tạo, sửa chữa phòng mà không có sự đồng ý.</li>
                    <li>Báo cáo kịp thời các hư hỏng, sự cố.</li>
                  </ul>
                </div>
              </div>
            </div>
          ) : activeTab === 'pass-phong' ? (
            <div className="max-w-5xl mx-auto space-y-6">
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-3 py-1 rounded-full uppercase">{t('passBadge')}</span>
                  <h2 className="text-xl font-black text-slate-900 mt-2">{t('passTitle')}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{t('passSub')}</p>
                </div>
                <Button onClick={() => toast.info('Tính năng đăng bài Pass phòng đang mở rộng.')} className="bg-amber-500 hover:bg-amber-600 text-white font-black text-xs h-11 px-5 rounded-xl shadow-md flex items-center gap-2">
                  <PlusCircle className="w-4 h-4" /> {t('postPassBtn')}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {passPhongList.map((item) => (
                  <div key={item.id} className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4 hover:border-amber-400 transition">
                    <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="text-base font-black text-slate-900">Phòng {item.maPhong} ({item.dienTich}m²)</h3>
                        <p className="text-xs text-slate-500">{item.toaNha}</p>
                      </div>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase">Đang Pass</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400 line-through">Giá gốc: {formatCurrency(item.giaGoc)}</span>
                      <span className="text-lg font-black text-rose-600">Giá Pass: {formatCurrency(item.giaPass)}/{t('month')}</span>
                    </div>

                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                      💬 <strong>Lý do pass:</strong> {item.lyDo}
                    </p>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-500 font-bold">Chủ phòng: <strong className="text-slate-900">{item.tenChuCu}</strong></span>
                      <Button onClick={() => window.open(`https://zalo.me/${item.sdt}`, '_blank')} className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs h-9 px-4 rounded-xl shadow-xs">
                        <PhoneCall className="w-3.5 h-3.5 mr-1.5" /> Thuê lại ngay ({item.sdt})
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'o-ghep' ? (
            <div className="max-w-5xl mx-auto space-y-6">
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="bg-blue-100 text-blue-800 text-[10px] font-black px-3 py-1 rounded-full uppercase">{t('shareBadge')}</span>
                  <h2 className="text-xl font-black text-slate-900 mt-2">{t('shareTitle')}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{t('shareSub')}</p>
                </div>
                <Button onClick={() => toast.info('Tính năng đăng tin ở ghép đang mở rộng.')} className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs h-11 px-5 rounded-xl shadow-md flex items-center gap-2">
                  <PlusCircle className="w-4 h-4" /> {t('postShareBtn')}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {oGhepList.map((item) => (
                  <div key={item.id} className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4 hover:border-blue-400 transition">
                    <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="text-base font-black text-slate-900">Tìm ở ghép phòng {item.maPhong}</h3>
                        <p className="text-xs text-blue-600 font-bold">Ngân sách: {item.nganSach}</p>
                      </div>
                      <span className="bg-blue-100 text-blue-800 text-[10px] font-black px-2.5 py-1 rounded-full uppercase">{item.gioiTinh}</span>
                    </div>

                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                      🎯 <strong>Yêu cầu / Tiêu chí:</strong> {item.tieuChi}
                    </p>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-500 font-bold">Đăng bởi: <strong className="text-slate-900">{item.tenNguoiDang}</strong></span>
                      <Button onClick={() => window.open(`https://zalo.me/${item.sdt}`, '_blank')} className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs h-9 px-4 rounded-xl shadow-xs">
                        <PhoneCall className="w-3.5 h-3.5 mr-1.5" /> Liên hệ ở ghép ({item.sdt})
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'ban-do' ? (
            <div className="max-w-5xl mx-auto space-y-6">
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-3 py-1 rounded-full uppercase">{t('gpsBadge')}</span>
                  <h2 className="text-xl font-black text-slate-900 mt-2">{t('gpsTitle')}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{t('gpsSub')}</p>
                </div>
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold">
                    📍
                  </div>
                  <div className="text-xs">
                    <p className="font-black text-slate-900">Văn phòng Admin {ADMIN_INFO.hoTen}</p>
                    <p className="text-slate-500">{ADMIN_INFO.noiLuuTru}</p>
                    <a href="https://maps.google.com/?q=21.054,105.735" target="_blank" rel="noreferrer" className="text-amber-600 font-bold hover:underline inline-flex items-center gap-1 mt-1">
                      Mở Google Maps chỉ đường <Compass className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex items-center gap-3">
                <Search className="w-5 h-5 text-amber-500 shrink-0 ml-2" />
                <Input 
                  placeholder="Gõ tìm nhanh mã phòng, số tầng hoặc tòa nhà..." 
                  value={gpsSearchTerm}
                  onChange={(e) => setGpsSearchTerm(e.target.value)}
                  className="h-11 bg-slate-50 border-slate-200 text-xs rounded-xl font-semibold focus:border-amber-500 w-full"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredGpsPhong.map((phong) => (
                  <div key={phong._id} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:border-amber-400 transition space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-black text-xs">
                          🏠
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-slate-900">Phòng {phong.maPhong}</h4>
                          <p className="text-[11px] text-slate-500">Tầng {phong.tang} • {phong.dienTich} m²</p>
                        </div>
                      </div>
                      <span className="text-xs font-black text-emerald-600">{formatCurrency(phong.giaThue)}/{t('month')}</span>
                    </div>

                    <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-slate-700">
                        <Navigation className="w-4 h-4 text-amber-500 shrink-0" />
                        <span>Tọa độ: <strong className="font-mono text-slate-900">{phong.gps?.lat.toFixed(4)}, {phong.gps?.lng.toFixed(4)}</strong></span>
                      </div>
                      <a 
                        href={`https://maps.google.com/?q=${phong.gps?.lat},${phong.gps?.lng}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] shadow-xs flex items-center gap-1"
                      >
                        Chỉ đường GPS
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'lich-su-thanh-toan' ? (
            <div className="max-w-4xl mx-auto bg-white border border-slate-200/80 rounded-3xl p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
                <div>
                  <h2 className="text-xl font-black text-slate-900">{t('payHistoryTitle')}</h2>
                  <p className="text-xs text-slate-500 mt-1">{t('payHistorySub')}</p>
                </div>
                {paymentHistory.length > 0 && (
                  <Button 
                    onClick={handleClearAllPaymentHistory}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-bold text-xs h-10 px-4 rounded-xl shadow-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" /> {t('clearAllHistory')}
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                {paymentHistory.map((item) => (
                  <div key={item.id} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-amber-300 transition">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-base shadow-xs">
                        ✓
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">Phòng <strong className="text-amber-600">{item.maPhong}</strong> - Mã giao dịch #{item.id}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{item.phuongThuc} • Ngày: {item.ngay}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-center">
                      <div className="text-right">
                        <span className="text-base font-black text-emerald-600 block">{formatCurrency(item.soTien)}</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full uppercase">{item.trangThai}</span>
                      </div>
                      <button
                        onClick={() => handleDeleteSinglePayment(item.id)}
                        className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-300 transition shadow-xs"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'lien-he' ? (
            <div className="max-w-2xl mx-auto bg-white border border-slate-200/80 rounded-3xl p-8 shadow-sm space-y-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto text-2xl font-black shadow-xs">
                👨‍💻
              </div>
              <div>
                <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-3 py-1 rounded-full uppercase">Ban Quản Trị Hệ Thống</span>
                <h2 className="text-2xl font-black text-slate-900 mt-2">{t('contactAdminTitle')}</h2>
                <p className="text-xs text-slate-500 mt-1">{t('contactAdminSub')}</p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-left space-y-3.5">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <span className="text-xs font-bold text-slate-500">Chủ quản hệ thống:</span>
                  <strong className="text-sm font-black text-slate-900">{ADMIN_INFO.hoTen}</strong>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <span className="text-xs font-bold text-slate-500">Hotline liên hệ:</span>
                  <strong className="text-sm font-black text-amber-600">{ADMIN_INFO.soDienThoai}</strong>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-slate-500">Địa chỉ văn phòng:</span>
                  <strong className="text-xs font-bold text-slate-800 text-right max-w-[280px]">{ADMIN_INFO.noiLuuTru}</strong>
                </div>
              </div>

              <div className="flex gap-3">
                <Button onClick={() => window.open(`https://zalo.me/${ADMIN_INFO.soDienThoai}`, '_blank')} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs h-11 rounded-xl shadow-sm">
                  Nhắn Zalo Admin
                </Button>
                <Button onClick={() => setActiveTab('danh-sach')} variant="outline" className="flex-1 border-slate-200 text-slate-800 font-bold text-xs h-11 rounded-xl">
                  {t('navExplore')}
                </Button>
              </div>
            </div>
          ) : showDetails && selectedPhong ? (
            <div className="max-w-5xl mx-auto space-y-5">
              <Button onClick={handleCloseDetails} variant="outline" size="sm" className="h-10 text-xs font-bold rounded-xl border-slate-200 bg-white shadow-xs">
                <ArrowLeft className="w-4 h-4 mr-1.5" /> {t('backToList')}
              </Button>

              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">Phòng {selectedPhong.maPhong}</h2>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-amber-500" />
                    {typeof selectedPhong.toaNha === 'object' && selectedPhong.toaNha ? (selectedPhong.toaNha as any).tenToaNha : 'Căn hộ cao cấp'} - Tầng {selectedPhong.tang}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-3xl font-black text-emerald-600">{formatCurrency(selectedPhong.giaThue)}<span className="text-xs font-normal text-slate-400">/{t('month')}</span></span>
                  <Button onClick={() => openPaymentModal(selectedPhong)} className="bg-amber-500 hover:bg-amber-600 text-white font-black text-xs h-11 px-7 rounded-xl shadow-md">
                    {t('payNow')}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-4">
                  <div className="aspect-video rounded-2xl bg-slate-100 overflow-hidden border border-slate-100 shadow-inner">
                    <img 
                      src={selectedPhong.anhPhong?.[selectedImageIndex] || selectedPhong.anhPhong?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'} 
                      alt="Phòng" 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium pt-2">{selectedPhong.moTa}</p>
                </div>

                <div className="space-y-4">
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-3.5">
                    <h4 className="text-xs font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-500" /> {t('serviceCosts')}
                    </h4>
                    <div className="flex justify-between text-xs"><span className="text-slate-500">⚡ {t('electricity')}:</span><strong className="text-amber-600">{selectedPhong.chiPhi?.tiendien}đ / số</strong></div>
                    <div className="flex justify-between text-xs"><span className="text-slate-500">💧 {t('water')}:</span><strong className="text-blue-600">{selectedPhong.chiPhi?.tiennuoc}</strong></div>
                    <div className="flex justify-between text-xs"><span className="text-slate-500">📶 {t('wifi')}:</span><strong className="text-emerald-600">{selectedPhong.chiPhi?.tienwifi}</strong></div>
                    <div className="flex justify-between text-xs pt-2.5 border-t border-slate-100"><span className="text-slate-500">🧹 {t('serviceFee')}:</span><span className="font-bold text-slate-800">{selectedPhong.chiPhi?.phidichvu}</span></div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3.5">
                  <span className="text-xs font-black text-slate-900 flex items-center gap-2 uppercase tracking-wider">
                    <SlidersHorizontal className="w-4 h-4 text-amber-500" /> {t('filterTitle')}
                  </span>
                  <span className="text-xs text-slate-500">{t('showing')} <strong className="text-amber-600 font-extrabold">{filteredPhong.length}</strong> {t('rooms')}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  <Input placeholder="Tìm mã phòng, mô tả..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="h-11 bg-slate-50 border-slate-200 text-xs rounded-xl focus:border-amber-500 font-medium" />
                  <select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} className="h-11 bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 outline-none font-semibold">
                    {CITIES_5.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                  <select value={priceRange} onChange={(e) => setPriceRange(e.target.value as any)} className="h-11 bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 outline-none font-semibold">
                    <option value="all">Tất cả mức giá</option>
                    <option value="under3">Dưới 3 triệu</option>
                    <option value="3to5">3 – 5 triệu</option>
                    <option value="5to10">5 – 10 triệu</option>
                    <option value="above10">Trên 10 triệu</option>
                  </select>
                  <select value={areaRange} onChange={(e) => setAreaRange(e.target.value as any)} className="h-11 bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 outline-none font-semibold">
                    <option value="all">Tất cả diện tích</option>
                    <option value="under20">Dưới 20 m²</option>
                    <option value="20to35">20 – 35 m²</option>
                    <option value="35to50">35 – 50 m²</option>
                    <option value="above50">Trên 50 m²</option>
                  </select>
                  <select value={selectedToaNha} onChange={(e) => setSelectedToaNha(e.target.value)} className="h-11 bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 outline-none font-semibold">
                    <option value="all">{t('allBuildings')}</option>
                    {toaNhaList.map(tn => <option key={tn._id} value={tn._id!}>{tn.tenToaNha}</option>)}
                  </select>
                  <select value={selectedTrangThai} onChange={(e) => setSelectedTrangThai(e.target.value)} className="h-11 bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 outline-none font-semibold">
                    <option value="all">{t('allStatuses')}</option>
                    <option value="trong">{t('availableRooms')}</option>
                    <option value="dangThue">{t('rentedRooms')}</option>
                  </select>
                </div>
              </div>

              {filteredPhong.length === 0 ? (
                <div className="text-center py-20 bg-white border border-slate-200/80 rounded-3xl text-slate-400 text-xs font-bold">
                  {t('noRoomsFound')}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredPhong.map((phong) => (
                    <div key={phong._id} className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs hover:shadow-lg hover:border-amber-400 transition-all duration-300 group flex flex-col justify-between">
                      <div>
                        <div 
                          onClick={() => openRoomDetails(phong)}
                          className="relative aspect-video bg-slate-100 overflow-hidden cursor-pointer"
                        >
                          <img 
                            src={phong.anhPhong?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'} 
                            alt={phong.maPhong} 
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                          />
                          <span className="absolute top-3 left-3 bg-emerald-500 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-md">
                            {phong.trangThai === 'trong' ? t('availableRooms') : t('rentedRooms')}
                          </span>

                          <button 
                            onClick={(e) => toggleWishlist(phong._id!, e)}
                            className="absolute top-3 right-3 p-2 rounded-2xl bg-white/90 backdrop-blur-xs shadow-md hover:bg-white text-slate-700 transition z-10"
                          >
                            <Heart className={`w-4 h-4 ${wishlist.includes(phong._id!) ? 'fill-rose-500 text-rose-500' : ''}`} />
                          </button>
                        </div>

                        <div className="p-5 space-y-3">
                          <div className="flex justify-between items-center">
                            <h3 className="text-base font-black text-slate-900">Phòng {phong.maPhong}</h3>
                            <span className="text-sm font-black text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1 rounded-xl">
                              {phong.dienTich} m²
                            </span>
                          </div>

                          <p className="text-xs text-slate-500 flex items-center gap-1.5 truncate">
                            <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            {typeof phong.toaNha === 'object' && phong.toaNha ? (phong.toaNha as any).tenToaNha : 'Khu trọ cao cấp'} - Tầng {phong.tang}
                          </p>

                          <div className="text-xl font-black text-emerald-600 pt-1">
                            {formatCurrency(phong.giaThue)} <span className="text-[11px] font-normal text-slate-400">/{t('month')}</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-5 pt-0 grid grid-cols-2 gap-3">
                        <Button 
                          onClick={() => openPaymentModal(phong)}
                          className="bg-amber-500 hover:bg-amber-600 text-white font-black text-xs h-11 rounded-xl shadow-xs"
                        >
                          {t('payBtn')}
                        </Button>
                        <Button 
                          onClick={() => openRoomDetails(phong)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs h-11 rounded-xl"
                        >
                          {t('detailsBtn')}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* MODAL THANH TOÁN (QR BIDV / THẺ VISA / TIỀN MẶT) + HỢP ĐỒNG KÝ GÓC DƯỚI BÊN PHẢI */}
      {showBookingModal && bookingPhong && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 max-w-2xl w-full shadow-2xl max-h-[92vh] overflow-y-auto space-y-5">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-3 py-1 rounded-full uppercase">
                  {paymentStep === 1 ? 'Bước 1/2: Phương thức thanh toán' : 'Bước 2/2: Hợp đồng & Ký tên'}
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-1.5">
                  Phòng {bookingPhong.maPhong} — {formatCurrency(bookingPhong.giaThue)}
                </h3>
              </div>
              <button onClick={() => setShowBookingModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg p-1">✕</button>
            </div>

            {paymentStep === 1 ? (
              <div className="space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('qr'); setCardError(''); }}
                    className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-xs font-bold transition ${
                      paymentMethod === 'qr' ? 'border-amber-500 bg-amber-50 text-amber-800 ring-2 ring-amber-500/30' : 'border-slate-200 text-slate-600 bg-slate-50/50 hover:bg-slate-100'
                    }`}
                  >
                    <QrCode className="w-5 h-5 text-amber-600" />
                    <span>1. QR BIDV</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('card'); setCardError(''); }}
                    className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-xs font-bold transition ${
                      paymentMethod === 'card' ? 'border-amber-500 bg-amber-50 text-amber-800 ring-2 ring-amber-500/30' : 'border-slate-200 text-slate-600 bg-slate-50/50 hover:bg-slate-100'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    <span>2. Thẻ Visa</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setPaymentMethod('cash'); setCardError(''); }}
                    className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-xs font-bold transition ${
                      paymentMethod === 'cash' ? 'border-amber-500 bg-amber-50 text-amber-800 ring-2 ring-amber-500/30' : 'border-slate-200 text-slate-600 bg-slate-50/50 hover:bg-slate-100'
                    }`}
                  >
                    <Banknote className="w-5 h-5 text-emerald-600" />
                    <span>3. Tiền mặt</span>
                  </button>
                </div>

                {paymentMethod === 'qr' && (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col items-center text-center space-y-3">
                    <img
                      src={ADMIN_INFO.qrImage}
                      alt={`Mã QR ${ADMIN_INFO.nganHang} ${ADMIN_INFO.hoTen}`}
                      className="w-56 h-56 object-contain bg-white p-2.5 rounded-2xl border border-slate-200 shadow-xs"
                    />
                    <div className="text-xs text-slate-800 space-y-1">
                      <p>Chủ tài khoản: <strong className="text-slate-900">{ADMIN_INFO.hoTen}</strong></p>
                      <p>STK: <strong className="text-amber-700">{ADMIN_INFO.stk}</strong> — Ngân hàng: <strong>{ADMIN_INFO.nganHang}</strong></p>
                      <p>Nội dung CK: <strong>PHONGTROHUB {bookingPhong.maPhong}</strong></p>
                    </div>
                    <Button
                      type="button"
                      onClick={() => { setHasSigned(false); setPaymentStep(2); }}
                      className="mt-2 bg-amber-500 hover:bg-amber-600 text-white font-black text-xs h-11 px-7 rounded-xl shadow-md flex items-center gap-2"
                    >
                      Tiếp theo <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-800">Thanh toán thẻ quốc tế</span>
                      <span className="bg-blue-900 text-white text-[10px] font-black tracking-wider px-2.5 py-1 rounded">VISA</span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">Số thẻ</label>
                        <Input
                          value={cardForm.soThe}
                          onChange={(e) => setCardForm({ ...cardForm, soThe: formatCardNumber(e.target.value) })}
                          placeholder="4532 1234 5678 9010"
                          className="h-10 bg-white text-xs rounded-xl"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Hết hạn (MM/YY)</label>
                          <Input
                            value={cardForm.exp}
                            onChange={(e) => setCardForm({ ...cardForm, exp: formatExpiry(e.target.value) })}
                            placeholder="12/28"
                            className="h-10 bg-white text-xs rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">CVV/CVC</label>
                          <Input
                            type="password"
                            maxLength={4}
                            value={cardForm.cvv}
                            onChange={(e) => setCardForm({ ...cardForm, cvv: e.target.value.replace(/\D/g, '') })}
                            placeholder="123"
                            className="h-10 bg-white text-xs rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600 block mb-1">Tên in trên thẻ</label>
                          <Input
                            value={cardForm.tenChuThe}
                            onChange={(e) => setCardForm({ ...cardForm, tenChuThe: e.target.value.toUpperCase() })}
                            placeholder="NGUYEN VAN A"
                            className="h-10 bg-white text-xs rounded-xl"
                          />
                        </div>
                      </div>
                    </div>

                    {cardError && <p className="text-xs font-bold text-rose-600">{cardError}</p>}

                    <Button
                      type="button"
                      onClick={handleProceedCardToContract}
                      className="w-full bg-amber-500 hover:bg-amber-600 text-white font-black text-xs h-11 rounded-xl shadow-md flex items-center justify-center gap-2"
                    >
                      Thanh toán &amp; Tiếp theo <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}

                {paymentMethod === 'cash' && (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 text-xs text-slate-800">
                    <p className="font-black text-sm text-slate-900">Thông tin thanh toán tiền mặt trực tiếp</p>
                    <div className="flex items-start gap-2.5">
                      <Building2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span><strong>Văn phòng:</strong> {ADMIN_INFO.vanPhong}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <PhoneCall className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span><strong>SĐT Admin ({ADMIN_INFO.hoTen}):</strong> {ADMIN_INFO.soDienThoai}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span><strong>Nơi lưu trú / Địa chỉ Admin:</strong> {ADMIN_INFO.noiLuuTru}</span>
                    </div>
                    <Button
                      type="button"
                      onClick={handleConfirmCashInfo}
                      className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs h-11 px-6 rounded-xl shadow-md"
                    >
                      Xác nhận đã nắm thông tin
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="border-2 border-slate-800 bg-white rounded-2xl p-6 text-xs leading-relaxed text-slate-900 shadow-inner">
                  <div className="text-center border-b border-slate-200 pb-3">
                    <p className="font-black uppercase text-[11px]">Cộng hòa xã hội chủ nghĩa Việt Nam</p>
                    <p className="font-bold underline text-[11px]">Độc lập - Tự do - Hạnh phúc</p>
                    <h4 className="mt-2 text-sm font-black uppercase">Hợp đồng thuê phòng trọ / căn hộ</h4>
                  </div>

                  <div className="mt-4 space-y-2">
                    <p><strong>Bên cho thuê (Admin):</strong> {ADMIN_INFO.hoTen} — SĐT: {ADMIN_INFO.soDienThoai} — STK: {ADMIN_INFO.stk} ({ADMIN_INFO.nganHang})</p>
                    <p><strong>Bên thuê:</strong> {profileForm.hoTen} — SĐT: {profileForm.soDienThoai}</p>
                    <p><strong>Phòng thuê:</strong> {bookingPhong.maPhong} — Giá thuê: <strong>{formatCurrency(bookingPhong.giaThue)}/{t('month')}</strong></p>
                    <p>
                      <strong>Nội dung &amp; điều khoản:</strong> Bên thuê thanh toán đúng hạn, sử dụng phòng đúng mục đích cư trú,
                      giữ gìn tài sản và tuân thủ nội quy quản lý của {ADMIN_INFO.vanPhong}.
                    </p>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <div className="w-60 text-center">
                      <p className="text-[11px] font-black uppercase text-slate-800">Chữ ký bên thuê</p>
                      <canvas
                        ref={canvasRef}
                        width={240}
                        height={110}
                        className="mt-2 w-full h-28 touch-none cursor-crosshair rounded-xl border-2 border-dashed border-slate-400 bg-white"
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                      />
                      <button
                        type="button"
                        onClick={clearCanvas}
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-900 font-semibold"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Ký lại
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-1">
                  <Button type="button" variant="outline" onClick={() => setPaymentStep(1)} className="flex-1 h-11 rounded-xl font-bold text-xs border-slate-200">
                    Quay lại
                  </Button>
                  <Button
                    type="button"
                    onClick={handleConfirmContractPayment}
                    className="flex-1 h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-2"
                  >
                    <PenTool className="w-4 h-4" /> Ký &amp; Hoàn tất thanh toán
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHATBOT AI */}
      <div className="fixed bottom-6 right-6 z-50">
        {!showChatbot ? (
          <button
            onClick={() => setShowChatbot(true)}
            className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-500 to-orange-400 text-white shadow-2xl flex items-center justify-center hover:scale-110 transition duration-300 ring-4 ring-amber-300/40"
          >
            <Bot className="w-7 h-7" />
          </button>
        ) : (
          <div className="w-80 sm:w-96 bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[480px]">
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-4 text-white flex justify-between items-center">
              <h4 className="text-xs font-black">PhongTroHub AI Assistant</h4>
              <button onClick={() => setShowChatbot(false)} className="text-white hover:opacity-80 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50 text-xs">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl ${msg.sender === 'user' ? 'bg-amber-500 text-white' : 'bg-white border text-slate-800'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatBottomRef} />
            </div>
            <div className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
              <Input
                placeholder="Nhập câu hỏi của bạn..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                className="h-10 bg-slate-50 border-slate-200 text-xs rounded-xl"
              />
              <button onClick={handleSendMessage} className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white transition">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}