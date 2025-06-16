import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faTruckFast, faIdCard, faShield, faHeadset, faCheckCircle } from "@fortawesome/free-solid-svg-icons"

const Wrapper = () => {
  const data = [
    {
      cover: <FontAwesomeIcon icon={faTruckFast} />,
      title: "Giao Hàng Nhanh Chóng",
      decs: "Miễn phí giao hàng cho đơn từ 500K. Giao hàng trong 24h tại TP.HCM và 2-3 ngày toàn quốc.",
      color: "from-blue-500 to-cyan-500",
      features: ["Miễn phí từ 500K", "Giao hàng 24h", "Toàn quốc"],
    },
    {
      cover: <FontAwesomeIcon icon={faIdCard} />,
      title: "Thanh Toán An Toàn",
      decs: "Hỗ trợ đa dạng phương thức thanh toán. Bảo mật thông tin khách hàng 100% với công nghệ mã hóa SSL.",
      color: "from-green-500 to-emerald-500",
      features: ["Đa dạng phương thức", "Bảo mật SSL", "An toàn 100%"],
    },
    {
      cover: <FontAwesomeIcon icon={faShield} />,
      title: "Bảo Hành Chất Lượng",
      decs: "Cam kết chất lượng sản phẩm chính hãng. Đổi trả miễn phí trong 30 ngày nếu không hài lòng.",
      color: "from-purple-500 to-pink-500",
      features: ["Hàng chính hãng", "Đổi trả 30 ngày", "Miễn phí đổi trả"],
    },
    {
      cover: <FontAwesomeIcon icon={faHeadset} />,
      title: "Hỗ Trợ Tận Tâm 24/7",
      decs: "Đội ngũ tư vấn chuyên nghiệp, nhiệt tình sẵn sàng hỗ trợ bạn mọi lúc mọi nơi qua nhiều kênh liên lạc.",
      color: "from-orange-500 to-red-500",
      features: ["Hỗ trợ 24/7", "Tư vấn chuyên nghiệp", "Đa kênh liên lạc"],
    },
  ]

  return (
    <section className="py-16 bg-gradient-to-br from-gray-50 via-white to-blue-50 rounded-3xl shadow-xl relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-blue-200/20 to-purple-200/20 rounded-full blur-3xl -translate-x-32 -translate-y-32" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-gradient-to-tl from-purple-200/20 to-pink-200/20 rounded-full blur-3xl translate-x-40 translate-y-40" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Enhanced Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-3 mb-6 px-6 py-3 bg-white/80 backdrop-blur-sm rounded-full shadow-lg">
            <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse" />
            <span className="text-sm font-semibold text-gray-600 uppercase tracking-wider">Cam kết chất lượng</span>
            <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-pulse" />
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Tại Sao Chọn
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {" "}
              Chúng Tôi?
            </span>
          </h2>

          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Chúng tôi cam kết mang đến trải nghiệm mua sắm tuyệt vời nhất với dịch vụ chuyên nghiệp và chất lượng sản
            phẩm hàng đầu
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {data.map((service, index) => (
            <div
              key={index}
              className="group relative bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 border border-gray-100 overflow-hidden"
            >
              {/* Background Gradient */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
              />

              <div className="relative p-8 text-center">
                {/* Icon */}
                <div
                  className={`w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-r ${service.color} flex items-center justify-center shadow-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}
                >
                  <div className="text-3xl text-white">{service.cover}</div>
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors duration-300">
                  {service.title}
                </h3>

                {/* Description */}
                <p className="text-gray-600 leading-relaxed mb-6 text-sm">{service.decs}</p>

                {/* Features List */}
                <div className="space-y-2">
                  {service.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-center justify-center gap-2 text-sm text-gray-500">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-green-500 text-xs" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Hover Effect Border */}
                <div
                  className={`absolute inset-0 rounded-3xl border-2 border-transparent group-hover:border-gradient-to-r group-hover:${service.color.replace("from-", "border-").replace("to-", "border-")} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                />
              </div>

              {/* Corner Decoration */}
              <div className="absolute top-4 right-4 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center group-hover:bg-gradient-to-r group-hover:from-blue-500 group-hover:to-purple-500 transition-all duration-500">
                <div className="w-2 h-2 bg-gray-400 rounded-full group-hover:bg-white transition-colors duration-500" />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-4 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <FontAwesomeIcon icon={faCheckCircle} className="text-white text-xl" />
            <span className="text-white font-bold text-lg">Trải nghiệm dịch vụ chất lượng cao ngay hôm nay!</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Wrapper
