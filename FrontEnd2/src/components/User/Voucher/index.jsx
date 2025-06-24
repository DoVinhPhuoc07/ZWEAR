import React, { useState, useEffect } from "react";
import axios from "axios";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faGift, 
  faPercent, 
  faCalendarAlt, 
  faSearch, 
  faFilter, 
  faSortAmountDown,
  faCopy, 
  faCheck, 
  faFire, 
  faStar, 
  faTag,
  faClock,
  faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons';

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
};

const VoucherComponent = () => {
  const [vouchers, setVouchers] = useState([]);
  const [copiedVoucherId, setCopiedVoucherId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    const fetchVouchers = async () => {
      try {
        setLoading(true);
        const response = await axios.get("http://localhost:8000/vouchers");
        setVouchers(response.data);
      } catch (error) {
        console.error("Lỗi khi gọi API:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVouchers();
  }, []);

  const handleCopyCode = (id, code) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedVoucherId(id);
      setTimeout(() => setCopiedVoucherId(null), 3000);
    });
  };

  const getVoucherGradient = (discount) => {
    if (discount >= 50) return "from-red-500 via-pink-500 to-purple-600";
    if (discount >= 30) return "from-orange-500 via-red-500 to-pink-600";
    if (discount >= 20) return "from-yellow-500 via-orange-500 to-red-500";
    if (discount >= 10) return "from-green-500 via-teal-500 to-blue-500";
    return "from-blue-500 via-purple-500 to-indigo-600";
  };

  const getVoucherIcon = (discount) => {
    if (discount >= 50) return faFire;
    if (discount >= 30) return faStar;
    if (discount >= 20) return faGift;
    return faTag;
  };

  const isExpiringSoon = (expirationDate) => {
    const today = new Date();
    const expiry = new Date(expirationDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7 && diffDays > 0;
  };

  const isExpired = (expirationDate) => {
    const today = new Date();
    const expiry = new Date(expirationDate);
    return expiry < today;
  };

  const getDaysLeft = (expirationDate) => {
    const today = new Date();
    const expiry = new Date(expirationDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const filteredVouchers = vouchers
    .filter(voucher => {
      const matchesSearch = voucher.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           voucher.discount_amount.toString().includes(searchTerm);
      
      if (filterType === "all") return matchesSearch;
      if (filterType === "active") return matchesSearch && !isExpired(voucher.expiration_date);
      if (filterType === "expired") return matchesSearch && isExpired(voucher.expiration_date);
      if (filterType === "expiring") return matchesSearch && isExpiringSoon(voucher.expiration_date);
      
      return matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "newest") return new Date(b.expiration_date) - new Date(a.expiration_date);
      if (sortBy === "discount") return b.discount_amount - a.discount_amount;
      if (sortBy === "expiry") return new Date(a.expiration_date) - new Date(b.expiration_date);
      return 0;
    });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-purple-500 border-t-transparent mb-4"></div>
            <p className="text-gray-600 text-lg">Đang tải voucher...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-700">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=60 height=60 viewBox=0 0 60 60 xmlns=http://www.w3.org/2000/svg%3E%3Cg fill=none fillRule=evenodd%3E%3Cg fill=%23ffffff fillOpacity=0.1%3E%3Ccircle cx=30 cy=30 r=2/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]"></div>
        
        <div className="relative container mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mb-6">
            <FontAwesomeIcon icon={faGift} className="text-3xl text-white" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
            Voucher Khuyến Mãi
          </h1>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Khám phá những ưu đãi tuyệt vời và tiết kiệm chi phí mua sắm của bạn
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-white/80">
            <div className="flex items-center gap-2">
              <FontAwesomeIcon icon={faPercent} />
              <span>Giảm giá lên đến 70%</span>
            </div>
            <div className="flex items-center gap-2">
              <FontAwesomeIcon icon={faCalendarAlt} />
              <span>Cập nhật hàng ngày</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Search and Filter Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 mb-8 shadow-lg border border-white/20">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <FontAwesomeIcon 
                icon={faSearch} 
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Tìm kiếm voucher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <div className="relative">
                <FontAwesomeIcon icon={faFilter} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="pl-10 pr-8 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white appearance-none"
                >
                  <option value="all">Tất cả</option>
                  <option value="active">Còn hiệu lực</option>
                  <option value="expiring">Sắp hết hạn</option>
                  <option value="expired">Đã hết hạn</option>
                </select>
              </div>

              <div className="relative">
                <FontAwesomeIcon icon={faSortAmountDown} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="pl-10 pr-8 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white appearance-none"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="discount">Giảm giá cao</option>
                  <option value="expiry">Sắp hết hạn</option>
                </select>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-6 mt-4 pt-4 border-t border-gray-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{vouchers.length}</div>
              <div className="text-sm text-gray-600">Tổng voucher</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {vouchers.filter(v => !isExpired(v.expiration_date)).length}
              </div>
              <div className="text-sm text-gray-600">Còn hiệu lực</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {vouchers.filter(v => isExpiringSoon(v.expiration_date)).length}
              </div>
              <div className="text-sm text-gray-600">Sắp hết hạn</div>
            </div>
          </div>
        </div>

        {/* Vouchers Grid */}
        {filteredVouchers.length === 0 ? (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-4">
              <FontAwesomeIcon icon={faGift} className="text-2xl text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">Không tìm thấy voucher</h3>
            <p className="text-gray-500">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredVouchers.map((voucher, index) => (
              <div 
                key={voucher.id} 
                className="group relative transform transition-all duration-300 hover:scale-105"
                style={{
                  animationDelay: `${index * 100}ms`,
                  animation: 'fadeInUp 0.6s ease-out forwards'
                }}
              >
                {/* Voucher Card */}
                <div className={`relative bg-gradient-to-br ${getVoucherGradient(voucher.discount_amount)} rounded-2xl p-8 text-white shadow-2xl overflow-hidden ${isExpired(voucher.expiration_date) ? 'opacity-75 grayscale' : ''}`}>
                  {/* Background Pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=40 height=40 viewBox=0 0 40 40 xmlns=http://www.w3.org/2000/svg%3E%3Cg fill=white fillOpacity=0.3%3E%3Cpath d=M20 20c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10zm10 0c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10z/%3E%3C/g%3E%3C/svg%3E')]"></div>
                  </div>

                  {/* Status Badges */}
                  <div className="absolute top-4 right-4 flex flex-col gap-2">
                    {voucher.discount_amount >= 50 && !isExpired(voucher.expiration_date) && (
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold animate-pulse flex items-center gap-1">
                        <FontAwesomeIcon icon={faFire} />
                        HOT
                      </span>
                    )}
                    {isExpiringSoon(voucher.expiration_date) && !isExpired(voucher.expiration_date) && (
                      <span className="bg-orange-500 text-white text-xs px-2 py-1 rounded-full font-bold flex items-center gap-1">
                        <FontAwesomeIcon icon={faClock} />
                        {getDaysLeft(voucher.expiration_date)} ngày
                      </span>
                    )}
                    {isExpired(voucher.expiration_date) && (
                      <span className="bg-gray-500 text-white text-xs px-2 py-1 rounded-full font-bold flex items-center gap-1">
                        <FontAwesomeIcon icon={faExclamationTriangle} />
                        Hết hạn
                      </span>
                    )}
                  </div>

                  {/* Voucher Icon & Image */}
                  <div className="text-center mb-6">
                    <div className="relative inline-block mb-4">
                      <img
                        src="/images/discount/bg-voucher.webp"
                        alt="Voucher"
                        className="w-16 h-16 mx-auto rounded-xl shadow-lg"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                      <div className="hidden items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-xl">
                        <FontAwesomeIcon 
                          icon={getVoucherIcon(voucher.discount_amount)} 
                          className="text-2xl text-white" 
                        />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold mb-2">
                      Giảm {voucher.discount_amount}%
                    </h3>
                    <p className="text-white/90 text-sm">
                      Áp dụng cho tất cả sản phẩm
                    </p>
                  </div>

                  {/* Voucher Code */}
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 mb-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-white/80 text-xs mb-1">Mã voucher</p>
                        <p className="font-mono font-bold text-lg tracking-wider">
                          {voucher.code}
                        </p>
                      </div>
                      <button
                        onClick={() => handleCopyCode(voucher.id, voucher.code)}
                        disabled={isExpired(voucher.expiration_date)}
                        className={`ml-4 px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                          isExpired(voucher.expiration_date)
                            ? 'bg-gray-500 cursor-not-allowed'
                            : copiedVoucherId === voucher.id
                            ? 'bg-green-500 text-white'
                            : 'bg-white text-gray-800 hover:bg-gray-100 active:scale-95'
                        }`}
                      >
                        <FontAwesomeIcon 
                          icon={copiedVoucherId === voucher.id ? faCheck : faCopy} 
                          className="mr-2" 
                        />
                        {copiedVoucherId === voucher.id ? 'Đã sao chép!' : 'Sao chép'}
                      </button>
                    </div>
                  </div>

                  {/* Expiry Date */}
                  <div className="text-center">
                    <div className="flex items-center justify-center text-white/80 text-sm">
                      <FontAwesomeIcon icon={faCalendarAlt} className="mr-2" />
                      <span>Hạn sử dụng: {formatDate(voucher.expiration_date)}</span>
                    </div>
                    {!isExpired(voucher.expiration_date) && (
                      <div className="mt-2 text-xs text-white/70">
                        {isExpiringSoon(voucher.expiration_date) 
                          ? `Còn ${getDaysLeft(voucher.expiration_date)} ngày` 
                          : `Còn ${getDaysLeft(voucher.expiration_date)} ngày`
                        }
                      </div>
                    )}
                  </div>

                  {/* Decorative Elements */}
                  <div className="absolute -left-6 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-purple-50 rounded-full"></div>
                  <div className="absolute -right-6 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-purple-50 rounded-full"></div>
                  
                  {/* Perforated Edge Effect */}
                  <div className="absolute left-0 top-1/2 transform -translate-y-1/2 flex flex-col gap-2">
                    {[...Array(8)].map((_, i) => (
                      <div key={i} className="w-3 h-3 bg-purple-50 rounded-full -ml-1.5"></div>
                    ))}
                  </div>
                  <div className="absolute right-0 top-1/2 transform -translate-y-1/2 flex flex-col gap-2">
                    {[...Array(8)].map((_, i) => (
                      <div key={i} className="w-3 h-3 bg-purple-50 rounded-full -mr-1.5"></div>
                    ))}
                  </div>

                  {/* Expired Overlay */}
                  {isExpired(voucher.expiration_date) && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-2xl">
                      <div className="text-center">
                        <FontAwesomeIcon icon={faExclamationTriangle} className="text-4xl text-white mb-2" />
                        <p className="text-white font-bold">Đã hết hạn</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VoucherComponent;
