import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowRight, faGift, faPercent } from "@fortawesome/free-solid-svg-icons"

const Annocument = () => {
  return (
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Banner */}
          <div className="lg:col-span-2 relative group overflow-hidden rounded-3xl shadow-2xl">
            <img
              src="./images/banner-1.png"
              className="w-full h-[400px] object-cover transition-transform duration-700 group-hover:scale-110"
              alt="Promotional Banner 1"
            />

            {/* Enhanced Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent">
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            </div>

            {/* Content */}
            <div className="absolute inset-0 flex items-center p-8 lg:p-12">
              <div className="text-white max-w-lg">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-pink-500 rounded-full text-sm font-bold mb-6 shadow-lg">
                  <FontAwesomeIcon icon={faPercent} />
                  <span>KHUYẾN MÃI ĐặC BIỆT</span>
                </div>

                {/* Title */}
                <h3 className="text-3xl lg:text-4xl font-bold mb-4 leading-tight">
                  Bộ Sưu Tập
                  <br />
                  <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
                    Mùa Hè 2024
                  </span>
                </h3>

                {/* Description */}
                <p className="text-lg mb-6 text-gray-200 leading-relaxed">
                  Khám phá những thiết kế mới nhất với phong cách trẻ trung, năng động và đầy cá tính cho mùa hè sôi
                  động.
                </p>

                {/* Features */}
                <div className="flex flex-wrap gap-4 mb-8">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span>Miễn phí vận chuyển</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span>Đổi trả 30 ngày</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                    <span>Bảo hành chất lượng</span>
                  </div>
                </div>

                {/* CTA Button */}
                <button className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
                  <FontAwesomeIcon icon={faGift} />
                  <span>Khám phá ngay</span>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="group-hover:translate-x-1 transition-transform duration-300"
                  />
                </button>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-6 right-6 w-16 h-16 bg-white/10 rounded-full blur-xl animate-pulse" />
            <div
              className="absolute bottom-6 right-12 w-12 h-12 bg-yellow-400/20 rounded-full blur-lg animate-pulse"
              style={{ animationDelay: "1s" }}
            />
          </div>

          {/* Side Banner */}
          <div className="relative group overflow-hidden rounded-3xl shadow-2xl">
            <img
              src="./images/banner-2.png"
              className="w-full h-[400px] object-cover transition-transform duration-700 group-hover:scale-110"
              alt="Promotional Banner 2"
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

            {/* Content */}
            <div className="absolute inset-0 flex items-end p-6">
              <div className="text-white w-full">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-xs font-bold mb-4 shadow-lg">
                  <FontAwesomeIcon icon={faGift} />
                  <span>PHỤ KIỆN</span>
                </div>

                {/* Title */}
                <h3 className="text-2xl font-bold mb-3 leading-tight">
                  Phụ Kiện
                  <br />
                  <span className="text-yellow-400">Độc Đáo</span>
                </h3>

                {/* Description */}
                <p className="text-gray-200 mb-4 text-sm leading-relaxed">
                  Hoàn thiện phong cách của bạn với những phụ kiện thời trang độc đáo và chất lượng cao.
                </p>

                {/* Price Range */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-yellow-400 font-bold">Từ 99.000đ</span>
                  <span className="text-gray-400 text-sm">- Giá tốt nhất</span>
                </div>

                {/* CTA Button */}
                <button className="group w-full flex items-center justify-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-sm hover:bg-white/30 border border-white/30 text-white font-semibold rounded-full transition-all duration-300 transform hover:scale-105">
                  <span>Xem thêm</span>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="group-hover:translate-x-1 transition-transform duration-300"
                  />
                </button>
              </div>
            </div>

            {/* Corner Decoration */}
            <div className="absolute top-4 right-4 w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
              <FontAwesomeIcon icon={faGift} className="text-white text-xs" />
            </div>
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { number: "2000+", label: "Sản phẩm", icon: faGift },
            { number: "50K+", label: "Khách hàng", icon: faArrowRight },
            { number: "99%", label: "Hài lòng", icon: faPercent },
            { number: "24/7", label: "Hỗ trợ", icon: faArrowRight },
          ].map((stat, index) => (
            <div
              key={index}
              className="text-center p-6 bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="w-12 h-12 mx-auto mb-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                <FontAwesomeIcon icon={stat.icon} className="text-white" />
              </div>
              <div className="text-2xl font-bold text-gray-800 mb-1">{stat.number}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Annocument
