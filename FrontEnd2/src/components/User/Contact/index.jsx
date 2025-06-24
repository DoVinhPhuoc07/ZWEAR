import React, { useState } from "react";
import emailjs from "@emailjs/browser";
import { FaEnvelope, FaUser, FaPaperPlane, FaPhone, FaMapMarkerAlt, FaClock, FaCheckCircle } from "react-icons/fa";

const Contact = () => {
  const [loading, setLoading] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [formData, setFormData] = useState({
    to_name: '',
    user_email: '',
    message: ''
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
  
    emailjs
      .sendForm(
        "service_zajfqos",
        "template_77jcf8y",
        e.target,
        "lDMI9mtsBRTK-joT6"
      )
      .then(
        () => {
          setLoading(false);
          setMessageSent(true);
          setFormData({ to_name: '', user_email: '', message: '' });
          e.target.reset();
          
          // Auto hide success message after 5 seconds
          setTimeout(() => setMessageSent(false), 5000);
        },
        (error) => {
          setLoading(false);
          console.error("Error sending email:", error);
          alert("Có lỗi xảy ra. Vui lòng thử lại.");
        }
      );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto text-center mb-16">
        <div className="relative">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
            Liên hệ với chúng tôi
          </h1>
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-blue-400 to-pink-400 rounded-full"></div>
        </div>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn. Hãy để lại thông tin và chúng tôi sẽ phản hồi trong thời gian sớm nhất!
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Contact Info Cards */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-8 shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mr-4">
                <FaPhone className="text-white text-xl" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800">Điện thoại</h3>
            </div>
            <p className="text-gray-600 text-lg">+84 123 456 789</p>
            <p className="text-gray-600 text-lg">+84 987 654 321</p>
          </div>

          <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-8 shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mr-4">
                <FaEnvelope className="text-white text-xl" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800">Email</h3>
            </div>
            <p className="text-gray-600 text-lg">zwear@gmail.com</p>
            <p className="text-gray-600 text-lg">zwearsupport@gmail.com</p>
          </div>

          <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-8 shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center mr-4">
                <FaMapMarkerAlt className="text-white text-xl" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800">Địa chỉ</h3>
            </div>
            <p className="text-gray-600 text-lg">123 Đường ABC, Quận XYZ</p>
            <p className="text-gray-600 text-lg">Thành phố Hồ Chí Minh</p>
          </div>

          <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-8 shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-teal-500 rounded-full flex items-center justify-center mr-4">
                <FaClock className="text-white text-xl" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800">Giờ làm việc</h3>
            </div>
            <p className="text-gray-600 text-lg">Thứ 2 - Thứ 6: 8:00 - 18:00</p>
            <p className="text-gray-600 text-lg">Thứ 7: 8:00 - 12:00</p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-8 md:p-12 shadow-xl border border-white/20">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">Gửi tin nhắn cho chúng tôi</h2>
              <p className="text-gray-600 text-lg">Điền thông tin vào form bên dưới và chúng tôi sẽ liên hệ lại với bạn</p>
            </div>

            {messageSent && (
              <div className="mb-8 p-6 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl">
                <div className="flex items-center">
                  <FaCheckCircle className="text-green-500 text-2xl mr-4" />
                  <div>
                    <h4 className="text-green-800 font-semibold text-lg">Gửi thành công!</h4>
                    <p className="text-green-600">Tin nhắn đã được gửi thành công. Cảm ơn bạn đã liên hệ với chúng tôi!</p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="group">
                  <label htmlFor="to_name" className="block text-sm font-semibold text-gray-700 mb-3">
                    <FaUser className="inline mr-2 text-blue-500" />
                    Tên của bạn
                  </label>
                  <input
                    type="text"
                    name="to_name"
                    id="to_name"
                    value={formData.to_name}
                    onChange={handleInputChange}
                    placeholder="Nhập tên của bạn"
                    required
                    className="w-full px-6 py-4 border-2 border-gray-200 rounded-xl shadow-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 text-lg group-hover:border-gray-300"
                  />
                </div>
                <div className="group">
                  <label htmlFor="user_email" className="block text-sm font-semibold text-gray-700 mb-3">
                    <FaEnvelope className="inline mr-2 text-purple-500" />
                    Email của bạn
                  </label>
                  <input
                    type="email"
                    name="user_email"
                    id="user_email"
                    value={formData.user_email}
                    onChange={handleInputChange}
                    placeholder="Nhập email của bạn"
                    required
                    className="w-full px-6 py-4 border-2 border-gray-200 rounded-xl shadow-sm focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all duration-300 text-lg group-hover:border-gray-300"
                  />
                </div>
              </div>
              
              <div className="group">
                <label htmlFor="message" className="block text-sm font-semibold text-gray-700 mb-3">
                  <FaPaperPlane className="inline mr-2 text-pink-500" />
                  Tin nhắn
                </label>
                <textarea
                  name="message"
                  id="message"
                  rows="6"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Nhập nội dung tin nhắn của bạn..."
                  required
                  className="w-full px-6 py-4 border-2 border-gray-200 rounded-xl shadow-sm focus:border-pink-500 focus:ring-4 focus:ring-pink-100 transition-all duration-300 text-lg resize-none group-hover:border-gray-300"
                ></textarea>
              </div>
              
              <div className="text-center">
                <button
                  type="submit"
                  disabled={loading}
                  className={`inline-flex items-center px-12 py-4 rounded-xl text-white font-bold text-lg shadow-lg transition-all duration-300 transform hover:scale-105 ${
                    loading 
                      ? "bg-gray-400 cursor-not-allowed" 
                      : "bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 hover:shadow-2xl"
                  }`}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                      Đang gửi...
                    </>
                  ) : (
                    <>
                      <FaPaperPlane className="mr-3" />
                      Gửi tin nhắn
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-blue-200 rounded-full opacity-20 animate-pulse"></div>
      <div className="absolute top-40 right-20 w-16 h-16 bg-purple-200 rounded-full opacity-20 animate-pulse delay-1000"></div>
      <div className="absolute bottom-20 left-20 w-24 h-24 bg-pink-200 rounded-full opacity-20 animate-pulse delay-2000"></div>
    </div>
  );
};

export default Contact;
