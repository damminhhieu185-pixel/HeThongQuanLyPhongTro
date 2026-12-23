'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Search, 
  Home, 
  MapPin, 
  Users, 
  Square, 
  DollarSign, 
  Phone,
  Eye,
  ArrowLeft,
  Star,
  ZoomIn,
  Globe
} from 'lucide-react';
import { Phong, ToaNha } from '@/types';
import { toast } from 'sonner';
import Link from 'next/link';
import { ImageCarousel } from '@/components/ui/image-carousel';
import { useRouter } from 'next/navigation';

// Danh sách 50 ngôn ngữ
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

// Từ điển đa ngôn ngữ cho trang Xem Phòng
const i18nDict: Record<string, Record<string, string>> = {
  vi: {
    title: 'Danh sách phòng cho thuê',
    subtitle: 'Tìm phòng phù hợp với nhu cầu của bạn',
    backHome: 'Về trang chủ',
    searchTitle: 'Tìm kiếm phòng',
    searchSubtitle: 'Tìm phòng phù hợp với nhu cầu của bạn',
    searchLabel: 'Tìm kiếm',
    searchPlaceholder: 'Nhập mã phòng, mô tả...',
    buildingLabel: 'Tòa nhà',
    selectBuilding: 'Chọn tòa nhà',
    allBuildings: 'Tất cả tòa nhà',
    statusLabel: 'Trạng thái',
    selectStatus: 'Chọn trạng thái',
    allStatuses: 'Tất cả trạng thái',
    showing: 'Hiển thị',
    of: 'trong',
    rooms: 'phòng',
    totalRooms: 'Tổng số phòng',
    emptyRooms: 'Phòng trống',
    rentingRooms: 'Đang thuê',
    reservedRooms: 'Đã đặt',
    statusAvailable: 'Trống',
    statusRented: 'Đang thuê',
    statusReserved: 'Đã đặt',
    statusMaintenance: 'Bảo trì',
    viewImages: 'Xem ảnh',
    month: 'tháng',
    viewDetails: 'Xem chi tiết',
    backToList: 'Quay lại danh sách',
    roomInfo: 'Thông tin phòng',
    priceCard: 'Giá thuê',
    deposit: 'Tiền cọc',
    contactRent: 'Liên hệ thuê phòng',
    contactNow: 'Liên hệ ngay',
    noRoomsFound: 'Không tìm thấy phòng nào',
    tryChangeFilter: 'Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm',
    clearFilter: 'Xóa bộ lọc',
    fullScreen: 'Xem toàn màn hình',
    description: 'Mô tả',
    amenities: 'Tiện nghi',
    maxPeople: 'Số người tối đa',
    area: 'Diện tích',
    floor: 'Tầng',
    roomCode: 'Mã phòng'
  },
  en: {
    title: 'Room Rental List',
    subtitle: 'Find the perfect room for your needs',
    backHome: 'Back to Home',
    searchTitle: 'Search Rooms',
    searchSubtitle: 'Find the room matching your criteria',
    searchLabel: 'Search',
    searchPlaceholder: 'Enter room code, description...',
    buildingLabel: 'Building',
    selectBuilding: 'Select building',
    allBuildings: 'All Buildings',
    statusLabel: 'Status',
    selectStatus: 'Select status',
    allStatuses: 'All Statuses',
    showing: 'Showing',
    of: 'of',
    rooms: 'rooms',
    totalRooms: 'Total Rooms',
    emptyRooms: 'Available',
    rentingRooms: 'Rented',
    reservedRooms: 'Reserved',
    statusAvailable: 'Available',
    statusRented: 'Rented',
    statusReserved: 'Reserved',
    statusMaintenance: 'Maintenance',
    viewImages: 'View Photos',
    month: 'month',
    viewDetails: 'View Details',
    backToList: 'Back to List',
    roomInfo: 'Room Information',
    priceCard: 'Rental Price',
    deposit: 'Deposit',
    contactRent: 'Contact for Rent',
    contactNow: 'Contact Now',
    noRoomsFound: 'No rooms found',
    tryChangeFilter: 'Try changing your filters or search keywords',
    clearFilter: 'Clear filters',
    fullScreen: 'Fullscreen View',
    description: 'Description',
    amenities: 'Amenities',
    maxPeople: 'Max People',
    area: 'Area',
    floor: 'Floor',
    roomCode: 'Room Code'
  },
  zh: {
    title: '出租房间列表',
    subtitle: '寻找最适合您需求的房间',
    backHome: '返回首页',
    searchTitle: '搜索房间',
    searchSubtitle: '寻找符合条件的房间',
    searchLabel: '搜索',
    searchPlaceholder: '输入房间代码、描述...',
    buildingLabel: '楼栋',
    selectBuilding: '选择楼栋',
    allBuildings: '所有楼栋',
    statusLabel: '状态',
    selectStatus: '选择状态',
    allStatuses: '所有状态',
    showing: '显示',
    of: '共',
    rooms: '间',
    totalRooms: '房间总数',
    emptyRooms: '空闲房间',
    rentingRooms: '已出租',
    reservedRooms: '已预订',
    statusAvailable: '空闲',
    statusRented: '已出租',
    statusReserved: '已预订',
    statusMaintenance: '维护中',
    viewImages: '查看图片',
    month: '月',
    viewDetails: '查看详情',
    backToList: '返回列表',
    roomInfo: '房间信息',
    priceCard: '租金',
    deposit: '押金',
    contactRent: '联系租房',
    contactNow: '立即联系',
    noRoomsFound: '未找到房间',
    tryChangeFilter: '请尝试更改筛选条件或搜索关键词',
    clearFilter: '清除筛选',
    fullScreen: '全屏查看',
    description: '描述',
    amenities: '设施',
    maxPeople: '最大入住人数',
    area: '面积',
    floor: '楼层',
    roomCode: '房间代码'
  },
  ko: {
    title: '임대 방 목록',
    subtitle: '귀하의 요구에 맞는 완벽한 방을 찾으세요',
    backHome: '홈으로 돌아가기',
    searchTitle: '방 검색',
    searchSubtitle: '조건에 맞는 방을 찾으세요',
    searchLabel: '검색',
    searchPlaceholder: '방 코드, 설명 입력...',
    buildingLabel: '건물',
    selectBuilding: '건물 선택',
    allBuildings: '모든 건물',
    statusLabel: '상태',
    selectStatus: '상태 선택',
    allStatuses: '모든 상태',
    showing: '표시 중',
    of: '/',
    rooms: '개',
    totalRooms: '전체 방 개수',
    emptyRooms: '빈 방',
    rentingRooms: '임대 중',
    reservedRooms: '예약됨',
    statusAvailable: '빈 방',
    statusRented: '임대 중',
    statusReserved: '예약됨',
    statusMaintenance: '유지보수',
    viewImages: '사진 보기',
    month: '월',
    viewDetails: '상세 보기',
    backToList: '목록으로 돌아가기',
    roomInfo: '방 정보',
    priceCard: '임대료',
    deposit: '보증금',
    contactRent: '임대 문의',
    contactNow: '지금 연락하기',
    noRoomsFound: '방을 찾을 수 없습니다',
    tryChangeFilter: '필터나 검색어를 변경해 보세요',
    clearFilter: '필터 초기화',
    fullScreen: '전체 화면',
    description: '설명',
    amenities: '편의 시설',
    maxPeople: '최대 인원',
    area: '면적',
    floor: '층',
    roomCode: '방 코드'
  },
  ja: {
    title: '賃貸部屋一覧',
    subtitle: 'ご希望に最適な部屋を見つけましょう',
    backHome: 'ホームに戻る',
    searchTitle: '部屋を探す',
    searchSubtitle: '条件に合う部屋を探す',
    searchLabel: '検索',
    searchPlaceholder: '部屋番号・説明を入力...',
    buildingLabel: '建物',
    selectBuilding: '建物を選ぶ',
    allBuildings: 'すべての建物',
    statusLabel: 'ステータス',
    selectStatus: 'ステータスを選ぶ',
    allStatuses: 'すべてのステータス',
    showing: '表示中',
    of: '/',
    rooms: '室',
    totalRooms: '総部屋数',
    emptyRooms: '空室',
    rentingRooms: '賃貸中',
    reservedRooms: '予約済み',
    statusAvailable: '空室',
    statusRented: '賃貸中',
    statusReserved: '予約済み',
    statusMaintenance: 'メンテナンス中',
    viewImages: '写真を見る',
    month: '月',
    viewDetails: '詳細を見る',
    backToList: 'リストに戻る',
    roomInfo: '部屋情報',
    priceCard: '賃料',
    deposit: '敷金',
    contactRent: '賃貸のお問い合わせ',
    contactNow: '今すぐ連絡',
    noRoomsFound: '部屋が見つかりません',
    tryChangeFilter: 'フィルターや検索キーワードを変更してください',
    clearFilter: 'フィルターをクリア',
    fullScreen: '全画面表示',
    description: '説明',
    amenities: '設備',
    maxPeople: '最大人数',
    area: '面積',
    floor: '階',
    roomCode: '部屋番号'
  }
};

export default function XemPhongPage() {
  const router = useRouter();

  // 1. Đồng bộ ngôn ngữ tự động từ localStorage (khớp với trang chính)
  const [currentLang, setCurrentLang] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('phongtro_lang') || 'vi';
    }
    return 'vi';
  });

  // 2. Lắng nghe sự kiện thay đổi ngôn ngữ toàn hệ thống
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

  // 3. Hàm dịch chữ
  const t = (key: string) => {
    const langObj = i18nDict[currentLang] || i18nDict['vi'];
    return langObj[key] || i18nDict['vi'][key] || key;
  };

  const [phongList, setPhongList] = useState<Phong[]>([]);
  const [toaNhaList, setToaNhaList] = useState<ToaNha[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedToaNha, setSelectedToaNha] = useState('');
  const [selectedTrangThai, setSelectedTrangThai] = useState('');
  const [selectedPhong, setSelectedPhong] = useState<Phong | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const scrollYRef = useRef(0);

  useEffect(() => {
    if (showDetails) {
      window.scrollTo(0, 0);
    } else {
      window.scrollTo(0, scrollYRef.current);
    }
  }, [showDetails]);

  useEffect(() => {
    fetchPhong();
    fetchToaNha();
    
    const urlParams = new URLSearchParams(window.location.search);
    const phongParam = urlParams.get('phong');
    if (phongParam) {
      setSearchTerm(phongParam);
    }
  }, []);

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
          setPhongList(result.data);
        }
      }
    } catch (error) {
      console.error('Error fetching phong:', error);
      toast.error('Có lỗi xảy ra khi tải danh sách phòng');
    } finally {
      setLoading(false);
    }
  };

  const fetchToaNha = async () => {
    try {
      const response = await fetch('/api/toa-nha-public');
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setToaNhaList(result.data);
        }
      }
    } catch (error) {
      console.error('Error fetching toa nha:', error);
    }
  };

  useEffect(() => {
    fetchPhong();
  }, [selectedToaNha, selectedTrangThai]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const phongParam = urlParams.get('phong');
    if (phongParam && phongList.length > 0) {
      const targetPhong = phongList.find(p => p.maPhong.toLowerCase() === phongParam.toLowerCase());
      if (targetPhong) {
        setSelectedPhong(targetPhong);
        setShowDetails(true);
        setSelectedImageIndex(0);
      }
    }
  }, [phongList]);

  const filteredPhong = phongList.filter(phong =>
    phong.maPhong.toLowerCase().includes(searchTerm.toLowerCase()) ||
    phong.moTa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (typeof phong.toaNha === 'object' && phong.toaNha && (phong.toaNha as any).tenToaNha?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getTrangThaiBadge = (trangThai: string) => {
    const variants = {
      trong: { variant: 'secondary' as const, label: t('statusAvailable'), color: 'text-green-600' },
      daDat: { variant: 'outline' as const, label: t('statusReserved'), color: 'text-blue-600' },
      dangThue: { variant: 'default' as const, label: t('statusRented'), color: 'text-orange-600' },
      baoTri: { variant: 'destructive' as const, label: t('statusMaintenance'), color: 'text-red-600' },
    };
    
    const config = variants[trangThai as keyof typeof variants] || variants.trong;
    return <Badge variant={config.variant} className={config.color}>{config.label}</Badge>;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const tienNghiLabels = {
    dieuhoa: 'Điều hòa',
    nonglanh: 'Nóng lạnh',
    tulanh: 'Tủ lạnh',
    giuong: 'Giường',
    tuquanao: 'Tủ quần áo',
    banlamviec: 'Bàn làm việc',
    ghe: 'Ghế',
    tivi: 'TV',
    wifi: 'WiFi',
    maygiat: 'Máy giặt',
    bep: 'Bếp',
    noi: 'Nồi',
    chen: 'Chén',
    bat: 'Bát',
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 relative">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle, #6366f1 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }}></div>
        </div>
        
        <div className="relative container mx-auto px-4 py-8">
          <div className="space-y-6">
            <div className="h-8 bg-gradient-to-r from-indigo-200 to-cyan-200 rounded-xl w-48 animate-pulse"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-96 bg-gradient-to-br from-white to-indigo-50 rounded-2xl shadow-lg animate-pulse border border-indigo-100"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showDetails && selectedPhong) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 relative">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle, #6366f1 1.5px, transparent 1.5px)',
            backgroundSize: '25px 25px'
          }}></div>
        </div>
        
        <div className="relative container mx-auto px-4 py-4 md:py-8">
          <div className="mb-4 md:mb-6">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDetails(false)}
              className="mb-3 md:mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('backToList')}
            </Button>
            
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <h1 className="text-xl md:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-indigo-800 via-purple-700 to-cyan-700 bg-clip-text text-transparent">
                  Phòng {selectedPhong.maPhong}
                </h1>
                <p className="text-xs md:text-sm text-slate-600">
                  {typeof selectedPhong.toaNha === 'object' ? (selectedPhong.toaNha as any).tenToaNha : 'N/A'} - {t('floor')} {selectedPhong.tang}
                </p>
              </div>
              <div className="text-left md:text-right">
                <div className="text-xl md:text-2xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                  {formatCurrency(selectedPhong.giaThue)}
                </div>
                <div className="text-xs md:text-sm text-slate-500">/ {t('month')}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
            <div className="lg:col-span-2 space-y-4 md:space-y-6">
              {selectedPhong.anhPhong && selectedPhong.anhPhong.length > 0 ? (
                <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                  <CardHeader className="p-4 md:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <CardTitle className="text-base md:text-lg bg-gradient-to-r from-indigo-700 to-purple-600 bg-clip-text text-transparent">{t('viewImages')}</CardTitle>
                      <ImageCarousel
                        images={selectedPhong.anhPhong}
                        trigger={
                          <Button variant="outline" size="sm" className="text-xs md:text-sm w-full sm:w-auto">
                            <ZoomIn className="h-3.5 w-3.5 md:h-4 md:w-4 mr-1 md:mr-2" />
                            {t('fullScreen')}
                          </Button>
                        }
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 md:p-6">
                    <div className="space-y-3 md:space-y-4">
                      <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                        <img
                          src={selectedPhong.anhPhong[selectedImageIndex]}
                          alt={`Ảnh phòng ${selectedImageIndex + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                        {selectedPhong.anhPhong.map((image, index) => (
                          <div 
                            key={index} 
                            className={`aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                              index === selectedImageIndex 
                                ? 'border-blue-500 ring-2 ring-blue-200' 
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                            onClick={() => setSelectedImageIndex(index)}
                          >
                            <img
                              src={image}
                              alt={`Ảnh phòng ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12 p-4 md:p-6">
                    <Home className="h-12 w-12 md:h-16 md:w-16 text-gray-400 mb-4" />
                    <p className="text-sm md:text-base text-gray-500">{t('viewImages')}</p>
                  </CardContent>
                </Card>
              )}

              {selectedPhong.moTa && (
                <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                  <CardHeader className="p-4 md:p-6">
                    <CardTitle className="text-base md:text-lg bg-gradient-to-r from-indigo-700 to-purple-600 bg-clip-text text-transparent">{t('description')}</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 md:p-6">
                    <p className="text-sm md:text-base text-gray-700 whitespace-pre-wrap">{selectedPhong.moTa}</p>
                  </CardContent>
                </Card>
              )}

              {selectedPhong.tienNghi && selectedPhong.tienNghi.length > 0 && (
                <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                  <CardHeader className="p-4 md:p-6">
                    <CardTitle className="text-base md:text-lg bg-gradient-to-r from-indigo-700 to-purple-600 bg-clip-text text-transparent">{t('amenities')}</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 md:p-6">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-3">
                      {selectedPhong.tienNghi.map((tienNghi) => (
                        <div key={tienNghi} className="flex items-center space-x-2">
                          <Star className="h-3 w-3 md:h-4 md:w-4 text-yellow-500 flex-shrink-0" />
                          <span className="text-xs md:text-sm truncate">{tienNghiLabels[tienNghi as keyof typeof tienNghiLabels] || tienNghi}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-4 md:space-y-6">
              <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
                <CardHeader className="p-4 md:p-6">
                  <CardTitle className="text-base md:text-lg bg-gradient-to-r from-indigo-700 to-purple-600 bg-clip-text text-transparent">{t('roomInfo')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 md:space-y-4 p-4 md:p-6">
                  <div className="flex items-center justify-between text-xs md:text-sm">
                    <span className="text-gray-600">{t('roomCode')}:</span>
                    <span className="font-medium">{selectedPhong.maPhong}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs md:text-sm">
                    <span className="text-gray-600">{t('buildingLabel')}:</span>
                    <span className="font-medium truncate ml-2">
                      {typeof selectedPhong.toaNha === 'object' ? (selectedPhong.toaNha as any).tenToaNha : 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs md:text-sm">
                    <span className="text-gray-600">{t('floor')}:</span>
                    <span className="font-medium">{selectedPhong.tang}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs md:text-sm">
                    <span className="text-gray-600">{t('area')}:</span>
                    <span className="font-medium">{selectedPhong.dienTich} m²</span>
                  </div>
                  <div className="flex items-center justify-between text-xs md:text-sm">
                    <span className="text-gray-600">{t('maxPeople')}:</span>
                    <span className="font-medium">{selectedPhong.soNguoiToiDa}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs md:text-sm">
                    <span className="text-gray-600">{t('statusLabel')}:</span>
                    {getTrangThaiBadge(selectedPhong.trangThai)}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-xl bg-gradient-to-br from-emerald-50/80 to-green-100/80 backdrop-blur-sm">
                <CardHeader className="p-4 md:p-6">
                  <CardTitle className="text-base md:text-lg bg-gradient-to-r from-emerald-700 to-green-600 bg-clip-text text-transparent">{t('priceCard')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 md:space-y-4 p-4 md:p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs md:text-sm text-gray-600">{t('priceCard')}:</span>
                    <span className="font-bold text-base md:text-lg text-green-600">
                      {formatCurrency(selectedPhong.giaThue)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs md:text-sm text-gray-600">{t('deposit')}:</span>
                    <span className="text-sm md:text-base font-medium">
                      {formatCurrency(selectedPhong.tienCoc)}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {selectedPhong.trangThai === 'trong' && (
                <Card className="border-0 shadow-xl bg-gradient-to-br from-green-50/80 to-emerald-100/80 backdrop-blur-sm">
                  <CardHeader className="p-4 md:p-6">
                    <CardTitle className="text-base md:text-lg bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent">{t('contactRent')}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 md:space-y-4 p-4 md:p-6">
                    <p className="text-xs md:text-sm text-slate-600">
                      Phòng này hiện đang trống và có thể cho thuê. Vui lòng liên hệ để biết thêm thông tin.
                    </p>
                    <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 border-0 shadow-lg hover:shadow-xl transition-all duration-300" size="sm">
                      <Phone className="h-4 w-4 mr-2" />
                      {t('contactNow')}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 relative">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle, #6366f1 2px, transparent 2px)',
          backgroundSize: '30px 30px'
        }}></div>
      </div>
      
      <div className="relative container mx-auto px-4 py-4 md:py-8">
        {/* Header với nút đổi ngôn ngữ đồng bộ */}
        <div className="mb-4 md:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h1 className="text-xl md:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-indigo-800 via-purple-700 to-cyan-700 bg-clip-text text-transparent">
                {t('title')}
              </h1>
              <p className="text-xs md:text-sm text-slate-600">{t('subtitle')}</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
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

              <Link href="/" className="w-full sm:w-auto">
                <Button variant="outline" size="sm" className="w-full sm:w-auto">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t('backHome')}
                </Button>
              </Link>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-cyan-500/5 rounded-3xl blur-xl"></div>
            
            <Card className="relative border-0 shadow-2xl bg-white/95 backdrop-blur-md overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-cyan-500/20 rounded-3xl p-[1px]">
                <div className="w-full h-full bg-white/95 backdrop-blur-md rounded-3xl"></div>
              </div>
              
              <div className="relative p-6 md:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Search className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg md:text-xl font-bold bg-gradient-to-r from-indigo-700 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
                      {t('searchTitle')}
                    </h2>
                    <p className="text-xs md:text-sm text-slate-500">{t('searchSubtitle')}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-2">{t('searchLabel')}</label>
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-xl blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-300"></div>
                      <div className="relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors duration-300" />
                        <Input
                          placeholder={t('searchPlaceholder')}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-12 pr-4 py-3 h-12 text-sm border-0 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/20 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md focus:shadow-lg"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-2">{t('buildingLabel')}</label>
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-xl blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-300"></div>
                      <div className="relative">
                        <Select value={selectedToaNha} onValueChange={setSelectedToaNha}>
                          <SelectTrigger className="h-12 text-sm border-0 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/20 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md focus:shadow-lg">
                            <SelectValue placeholder={t('selectBuilding')} />
                          </SelectTrigger>
                          <SelectContent className="border-0 shadow-xl rounded-xl bg-white/95 backdrop-blur-md">
                            <SelectItem value="all" className="text-sm hover:bg-slate-50">{t('allBuildings')}</SelectItem>
                            {toaNhaList.map((toaNha) => (
                              <SelectItem key={toaNha._id} value={toaNha._id!} className="text-sm hover:bg-slate-50">
                                {toaNha.tenToaNha}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-slate-700 mb-2">{t('statusLabel')}</label>
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-xl blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-300"></div>
                      <div className="relative">
                        <Select value={selectedTrangThai} onValueChange={setSelectedTrangThai}>
                          <SelectTrigger className="h-12 text-sm border-0 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/20 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md focus:shadow-lg">
                            <SelectValue placeholder={t('selectStatus')} />
                          </SelectTrigger>
                          <SelectContent className="border-0 shadow-xl rounded-xl bg-white/95 backdrop-blur-md">
                            <SelectItem value="all" className="text-sm hover:bg-slate-50">{t('allStatuses')}</SelectItem>
                            <SelectItem value="trong" className="text-sm hover:bg-emerald-50 text-emerald-700">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                {t('statusAvailable')}
                              </div>
                            </SelectItem>
                            <SelectItem value="daDat" className="text-sm hover:bg-blue-50 text-blue-700">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                {t('statusReserved')}
                              </div>
                            </SelectItem>
                            <SelectItem value="dangThue" className="text-sm hover:bg-orange-50 text-orange-700">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                                {t('statusRented')}
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-200/50">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-600">
                      {t('showing')} <span className="font-semibold text-slate-800">{filteredPhong.length}</span> {t('of')} <span className="font-semibold text-slate-800">{phongList.length}</span> {t('rooms')}
                    </p>
                    {(searchTerm || selectedToaNha || selectedTrangThai) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSearchTerm('');
                          setSelectedToaNha('');
                          setSelectedTrangThai('');
                        }}
                        className="text-xs text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                      >
                        {t('clearFilter')}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 lg:gap-6 mb-4 md:mb-8">
          <Card className="p-3 md:p-4 border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-100 hover:shadow-xl transition-all duration-300 hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] md:text-xs font-medium text-indigo-600">{t('totalRooms')}</p>
                <p className="text-base md:text-2xl font-bold text-indigo-800">{phongList.length}</p>
              </div>
              <Home className="h-3 w-3 md:h-4 md:w-4 text-indigo-500" />
            </div>
          </Card>

          <Card className="p-3 md:p-4 border-0 shadow-lg bg-gradient-to-br from-emerald-50 to-green-100 hover:shadow-xl transition-all duration-300 hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] md:text-xs font-medium text-emerald-600">{t('emptyRooms')}</p>
                <p className="text-base md:text-2xl font-bold text-emerald-700">
                  {phongList.filter(p => p.trangThai === 'trong').length}
                </p>
              </div>
              <Users className="h-3 w-3 md:h-4 md:w-4 text-emerald-500" />
            </div>
          </Card>

          <Card className="p-3 md:p-4 border-0 shadow-lg bg-gradient-to-br from-sky-50 to-blue-100 hover:shadow-xl transition-all duration-300 hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] md:text-xs font-medium text-sky-600">{t('rentingRooms')}</p>
                <p className="text-base md:text-2xl font-bold text-sky-700">
                  {phongList.filter(p => p.trangThai === 'dangThue').length}
                </p>
              </div>
              <Users className="h-3 w-3 md:h-4 md:w-4 text-sky-500" />
            </div>
          </Card>

          <Card className="p-3 md:p-4 border-0 shadow-lg bg-gradient-to-br from-amber-50 to-orange-100 hover:shadow-xl transition-all duration-300 hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] md:text-xs font-medium text-amber-600">{t('reservedRooms')}</p>
                <p className="text-base md:text-2xl font-bold text-amber-700">
                  {phongList.filter(p => p.trangThai === 'daDat').length}
                </p>
              </div>
              <Users className="h-3 w-3 md:h-4 md:w-4 text-amber-500" />
            </div>
          </Card>
        </div>

        {/* Room Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {filteredPhong.map((phong) => (
            <Card key={phong._id} className="group overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer bg-white/90 backdrop-blur-sm hover:scale-[1.02] hover:bg-white/95">
              <div className="aspect-video bg-gradient-to-br from-slate-100 to-slate-200 relative overflow-hidden">
                {phong.anhPhong && phong.anhPhong.length > 0 ? (
                  <>
                    <img
                      src={phong.anhPhong[0]}
                      alt={`Phòng ${phong.maPhong}`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <ImageCarousel
                      images={phong.anhPhong}
                      className="opacity-0 group-hover:opacity-100 transition-all duration-300"
                    />
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Home className="h-12 w-12 md:h-16 md:w-16 text-gray-400" />
                  </div>
                )}
                <div className="absolute top-2 left-2">
                  {getTrangThaiBadge(phong.trangThai)}
                </div>
              </div>
              
              <CardHeader className="p-4 md:p-6">
                <CardTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-base md:text-lg">
                  <span className="bg-gradient-to-r from-slate-700 to-slate-600 bg-clip-text text-transparent">Phòng {phong.maPhong}</span>
                  <span className="text-base md:text-lg font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                    {formatCurrency(phong.giaThue)}
                  </span>
                </CardTitle>
                <CardDescription className="flex flex-wrap gap-2 md:gap-4 text-xs md:text-sm">
                  <span className="flex items-center">
                    <MapPin className="h-3 w-3 md:h-4 md:w-4 mr-1 flex-shrink-0" />
                    <span className="truncate">{typeof phong.toaNha === 'object' ? (phong.toaNha as any).tenToaNha : 'N/A'}</span>
                  </span>
                  <span className="flex items-center">
                    <Square className="h-3 w-3 md:h-4 md:w-4 mr-1 flex-shrink-0" />
                    {phong.dienTich}m²
                  </span>
                  <span className="flex items-center">
                    <Users className="h-3 w-3 md:h-4 md:w-4 mr-1 flex-shrink-0" />
                    {phong.soNguoiToiDa} {t('maxPeople').toLowerCase()}
                  </span>
                </CardDescription>
              </CardHeader>

              <CardContent className="p-4 md:p-6">
                {phong.moTa && (
                  <p className="text-xs md:text-sm text-gray-600 mb-3 md:mb-4 line-clamp-2">
                    {phong.moTa}
                  </p>
                )}
                
                {phong.tienNghi && phong.tienNghi.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3 md:mb-4">
                    {phong.tienNghi.slice(0, 3).map((tienNghi) => (
                      <Badge key={tienNghi} variant="outline" className="text-[10px] md:text-xs">
                        {tienNghiLabels[tienNghi as keyof typeof tienNghiLabels] || tienNghi}
                      </Badge>
                    ))}
                    {phong.tienNghi.length > 3 && (
                      <Badge variant="outline" className="text-[10px] md:text-xs">
                        +{phong.tienNghi.length - 3}
                      </Badge>
                    )}
                  </div>
                )}

                <Button 
                  size="sm"
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 group" 
                  onClick={() => {
                    scrollYRef.current = window.scrollY;
                    setSelectedPhong(phong);
                    setSelectedImageIndex(0);
                    setShowDetails(true);
                  }}
                >
                  <Eye className="h-3.5 w-3.5 md:h-4 md:w-4 mr-2 group-hover:scale-110 transition-transform duration-300" />
                  {t('viewDetails')}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredPhong.length === 0 && (
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center justify-center py-12 p-4 md:p-6">
              <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mb-6">
                <Home className="h-10 w-10 md:h-12 md:w-12 text-indigo-500" />
              </div>
              <h3 className="text-base md:text-lg font-medium bg-gradient-to-r from-slate-700 to-slate-600 bg-clip-text text-transparent mb-2">
                {t('noRoomsFound')}
              </h3>
              <p className="text-xs md:text-sm text-slate-500 text-center">
                {t('tryChangeFilter')}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}