"use client"
import React, { useState, useEffect, useMemo } from "react"
import { Bar, Line, Doughnut } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
} from "chart.js"

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
)

// Statistics Card Component
const StatCard = ({ title, value, icon, color, trend, trendValue }) => (
  <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-gray-100 overflow-hidden">
    <div className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mb-2">
            {typeof value === "number" ? value.toLocaleString("vi-VN") : value}
          </p>
          {trend && (
            <div className={`flex items-center text-sm ${trend === "up" ? "text-green-600" : "text-red-600"}`}>
              <svg
                className={`w-4 h-4 mr-1 ${trend === "up" ? "rotate-0" : "rotate-180"}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17l5-5 5 5M7 7l5 5 5-5" />
              </svg>
              <span>{trendValue}% so với tháng trước</span>
            </div>
          )}
        </div>
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${color}`}>
          <div className="text-2xl">{icon}</div>
        </div>
      </div>
    </div>
    <div
      className={`h-2 ${color.replace("bg-", "bg-gradient-to-r from-").replace("/10", "/20 to-").replace("/10", "/10")}`}
    ></div>
  </div>
)

// Activity Feed Component
const ActivityFeedCard = ({ title, items, icon, color, emptyMessage, onViewAll }) => (
  <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
    <div className="p-6 border-b border-gray-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
            <span className="text-lg">{icon}</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
          >
            Xem tất cả
          </button>
        )}
      </div>
    </div>
    <div className="max-h-80 overflow-y-auto">
      {items && items.length > 0 ? (
        <div className="divide-y divide-gray-100">
          {items.slice(0, 5).map((item, index) => (
            <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-3">
                {item.image && (
                  <img
                    src={item.image || "/placeholder.svg"}
                    alt=""
                    className="w-12 h-12 rounded-lg object-cover bg-gray-100"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.title || item.name}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {item.description}
                    {item.content && (
                      <>
                        <br />
                        <span className="text-gray-800 font-medium">{item.content}</span>
                      </>
                    )}
                  </p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-xs text-gray-400">{item.time || item.date}</span>
                    {item.status && (
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          item.status === "Hết hàng"
                            ? "bg-red-100 text-red-600"
                            : item.status === "Còn hàng"
                              ? "bg-green-100 text-green-600"
                              : item.status === "Chờ xử lý"
                                ? "bg-yellow-100 text-yellow-600"
                                : item.status === "Đã giao"
                                  ? "bg-green-100 text-green-600"
                                  : item.status === "Mới"
                                    ? "bg-blue-100 text-blue-600"
                                    : item.status === "Thành viên mới"
                                      ? "bg-purple-100 text-purple-600"
                                      : item.status === "Sắp hết hàng"
                                        ? "bg-orange-100 text-orange-600"
                                        : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.status}
                      </span>
                    )}
                    {item.price && (
                      <span className="text-xs font-medium text-blue-600">
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(item.price)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-gray-500">{emptyMessage}</p>
        </div>
      )}
    </div>
  </div>
)

// Chart Card Component
const ChartCard = ({ title, children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden ${className}`}>
    <div className="p-6 border-b border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
    </div>
    <div className="p-6">{children}</div>
  </div>
)

// Loading Component
const LoadingCard = () => (
  <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-pulse">
    <div className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
          <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-32"></div>
        </div>
        <div className="w-16 h-16 bg-gray-200 rounded-2xl"></div>
      </div>
    </div>
    <div className="h-2 bg-gray-200"></div>
  </div>
)

const MainContent = React.memo(() => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalCategories: 0,
    totalOrders: 0,
    totalRevenue: 0,
  })
  const [orderCountByStatus, setOrderCountByStatus] = useState({})
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Activity data states
  const [recentProducts, setRecentProducts] = useState([])
  const [recentComments, setRecentComments] = useState([])
  const [outOfStockProducts, setOutOfStockProducts] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [newUsers, setNewUsers] = useState([])
  const [lowStockProducts, setLowStockProducts] = useState([])

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setLoading(true)
        // Fetch main statistics (giữ nguyên)
        const [productsRes, usersRes, categoriesRes, ordersRes, revenueRes, categoriesListRes] = await Promise.all([
          fetch("http://localhost:8000/product/products/count"),
          fetch("http://localhost:8000/user/users/total"),
          fetch("http://localhost:8000/category/categories/count"),
          fetch("http://localhost:8000/orders/orders/total"),
          fetch("http://localhost:8000/orders/sum/total-revenue"),
          fetch("http://localhost:8000/category"),
        ])

        if (
          !productsRes.ok ||
          !usersRes.ok ||
          !categoriesRes.ok ||
          !ordersRes.ok ||
          !revenueRes.ok ||
          !categoriesListRes.ok
        ) {
          throw new Error("Failed to fetch statistics data")
        }

        const [productsData, usersData, categoriesData, ordersData, revenueData, categoriesList] = await Promise.all([
          productsRes.json(),
          usersRes.json(),
          categoriesRes.json(),
          ordersRes.json(),
          revenueRes.json(),
          categoriesListRes.json(),
        ])

        setStats({
          totalProducts: productsData.totalProducts ?? 0,
          totalUsers: usersData.totalUsers ?? 0,
          totalCategories: categoriesData.total ?? 0,
          totalOrders: ordersData.totalOrders ?? 0,
          totalRevenue: revenueData.totalRevenue ?? 0,
        })
        setOrderCountByStatus(revenueData.orderCountByStatus ?? {})
        setCategories(categoriesList)

        // Fetch activity data từ các API mới
        await fetchActivityData()
      } catch (error) {
        console.error("Error fetching statistics:", error)
        setError("Không thể tải dữ liệu thống kê. Vui lòng thử lại sau.")
      } finally {
        setLoading(false)
      }
    }

    const fetchActivityData = async () => {
      try {
        // Sản phẩm mới
        const latestProductsRes = await fetch("http://localhost:8000/product/latest")
        if (latestProductsRes.ok) {
          const productsData = await latestProductsRes.json()
          // Nếu trả về object thì lấy mảng bên trong, nếu trả về mảng thì dùng trực tiếp
          const products = Array.isArray(productsData) ? productsData : productsData.products
          setRecentProducts(
            (products || []).map((product) => ({
              title: product.product_name,
              description: `Danh mục: ${product.category?.category_name || "N/A"}`,
              // time: new Date(product.createdAt).toLocaleDateString("vi-VN"),
              price: product.price,
              image: product.detail?.[0]?.productImage?.img_url
                ? `http://localhost:8000/img/${product.detail[0].productImage.img_url}`
                : null,
              status: "Mới",
            }))
          )
        }

        // Đơn hàng mới
        const latestOrdersRes = await fetch("http://localhost:8000/orders/latest")
        if (latestOrdersRes.ok) {
          const ordersData = await latestOrdersRes.json()
          const orders = Array.isArray(ordersData) ? ordersData : ordersData.orders
          setRecentOrders(
            (orders || []).map((order) => ({
              title: `Đơn hàng #${order.orders_id}`,
              description: `Khách hàng: ${order.user?.name || "N/A"}`,
              time: new Date(order.order_date).toLocaleDateString("vi-VN"), // SỬA DÒNG NÀY
              price: order.total_price,
              status: order.order_status,
            }))
          )
        }

        // Bình luận mới
        const latestCommentsRes = await fetch("http://localhost:8000/review/latest")
        if (latestCommentsRes.ok) {
          const commentsData = await latestCommentsRes.json()
          const comments = Array.isArray(commentsData) ? commentsData : commentsData.comments
          setRecentComments(
            (comments || []).map((review) => ({
              title: `${review.user?.name || "Khách hàng"} đã bình luận`,
              content: `Nội dung: ${review.content}`,
              time: new Date(review.date).toLocaleDateString("vi-VN"),
              description: `Sản phẩm: ${review.productDetail?.product?.product_name || "N/A"}`,
            }))
          )
        }

        // Sản phẩm hết hàng
        const outOfStockRes = await fetch("http://localhost:8000/detail/out-of-stock")
        if (outOfStockRes.ok) {
          const outOfStockData = await outOfStockRes.json()
          const outOfStock = Array.isArray(outOfStockData) ? outOfStockData : outOfStockData.data
          setOutOfStockProducts(
            (outOfStock || []).map((detail) => ({
              title: detail.product?.product_name || "Sản phẩm",
              description: `Mã SP: ${detail.product_id}`,
              time: "",
              price: "",
              image: detail.productImage?.img_url
                ? `http://localhost:8000/img/${detail.productImage.img_url}`
                : null,
              status: "Hết hàng",
            }))
          )
        }

        // Sản phẩm sắp hết hàng
        const lowStockRes = await fetch("http://localhost:8000/detail/low-stock")
        if (lowStockRes.ok) {
          const lowStockData = await lowStockRes.json()
          const lowStock = Array.isArray(lowStockData) ? lowStockData : lowStockData.data
          setLowStockProducts(
            (lowStock || []).map((detail) => ({
              title: detail.product?.product_name || "Sản phẩm",
              description: `Còn lại: ${detail.quantity} sản phẩm`,
              time: "",
              price: "",
              image: detail.productImage?.img_url
                ? `http://localhost:8000/img/${detail.productImage.img_url}`
                : null,
              status: "Sắp hết hàng",
            }))
          )
        }

        // Thành viên mới
        const latestUsersRes = await fetch("http://localhost:8000/user/latest")
        if (latestUsersRes.ok) {
          const usersData = await latestUsersRes.json()
          const users = Array.isArray(usersData) ? usersData : usersData.users
          setNewUsers(
            (users || []).map((user) => ({
              title: user.name,
              description: user.email,
              // time: new Date(user.created_at).toLocaleDateString("vi-VN"),
              image: user.avatar ? `http://localhost:8000/avatar/${user.avatar}` : null,
              status: "Thành viên mới",
            }))
          )
        }
      } catch (error) {
        console.error("Error fetching activity data:", error)
      }
    }

    fetchStatistics()
  }, [])

  // Chart configurations
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleColor: "white",
        bodyColor: "white",
        borderColor: "rgba(255, 255, 255, 0.1)",
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
      },
    },
  }

  const revenueChartData = useMemo(
    () => ({
      labels: ["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6"],
      datasets: [
        {
          label: "Doanh thu (VNĐ)",
          data: [12000000, 19000000, 15000000, 25000000, 22000000, stats.totalRevenue],
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          borderColor: "rgb(59, 130, 246)",
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: "rgb(59, 130, 246)",
          pointBorderColor: "white",
          pointBorderWidth: 2,
          pointRadius: 6,
        },
      ],
    }),
    [stats.totalRevenue],
  )

  const orderStatusChartData = useMemo(
    () => ({
      labels: Object.keys(orderCountByStatus),
      datasets: [
        {
          data: Object.values(orderCountByStatus),
          backgroundColor: [
            "rgba(34, 197, 94, 0.8)",
            "rgba(59, 130, 246, 0.8)",
            "rgba(249, 115, 22, 0.8)",
            "rgba(239, 68, 68, 0.8)",
            "rgba(168, 85, 247, 0.8)",
          ],
          borderColor: [
            "rgb(34, 197, 94)",
            "rgb(59, 130, 246)",
            "rgb(249, 115, 22)",
            "rgb(239, 68, 68)",
            "rgb(168, 85, 247)",
          ],
          borderWidth: 2,
          hoverOffset: 10,
        },
      ],
    }),
    [orderCountByStatus],
  )

  const categoryChartData = useMemo(
    () => ({
      labels: categories.map((category) => category.category_name),
      datasets: [
        {
          label: "Số lượng sản phẩm",
          data: categories.map(() => Math.floor(Math.random() * 50) + 10),
          backgroundColor: [
            "rgba(239, 68, 68, 0.8)",
            "rgba(34, 197, 94, 0.8)",
            "rgba(59, 130, 246, 0.8)",
            "rgba(249, 115, 22, 0.8)",
            "rgba(168, 85, 247, 0.8)",
            "rgba(236, 72, 153, 0.8)",
          ],
          borderColor: [
            "rgb(239, 68, 68)",
            "rgb(34, 197, 94)",
            "rgb(59, 130, 246)",
            "rgb(249, 115, 22)",
            "rgb(168, 85, 247)",
            "rgb(236, 72, 153)",
          ],
          borderWidth: 2,
        },
      ],
    }),
    [categories],
  )

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pl-64 p-8">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-red-800">Lỗi tải dữ liệu</h3>
              <p className="text-red-600">{error}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pl-64 p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">Chào mừng trở lại! Đây là tổng quan về hệ thống của bạn.</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="bg-white rounded-xl px-4 py-2 shadow-lg border border-gray-100">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-700">Hệ thống hoạt động</span>
              </div>
            </div>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg">
              Xuất báo cáo
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 mb-8">
        {loading ? (
          Array.from({ length: 5 }).map((_, index) => <LoadingCard key={index} />)
        ) : (
          <>
            <StatCard
              title="Tổng sản phẩm"
              value={stats.totalProducts}
              icon="📦"
              color="bg-blue-500/10 text-blue-600"
              trend="up"
              trendValue="12"
            />
            <StatCard
              title="Tổng thành viên"
              value={stats.totalUsers}
              icon="👥"
              color="bg-green-500/10 text-green-600"
              trend="up"
              trendValue="8"
            />
            <StatCard
              title="Tổng danh mục"
              value={stats.totalCategories}
              icon="📂"
              color="bg-purple-500/10 text-purple-600"
              trend="up"
              trendValue="3"
            />
            <StatCard
              title="Tổng đơn hàng"
              value={stats.totalOrders}
              icon="🛒"
              color="bg-orange-500/10 text-orange-600"
              trend="up"
              trendValue="15"
            />
            <StatCard
              title="Tổng doanh thu"
              value={`${(stats.totalRevenue / 1000000).toFixed(1)}M`}
              icon="💰"
              color="bg-emerald-500/10 text-emerald-600"
              trend="up"
              trendValue="23"
            />
          </>
        )}
      </div>

      {/* Activity Feed Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <ActivityFeedCard
          title="Sản phẩm mới"
          items={recentProducts}
          icon="🆕"
          color="bg-blue-500/10 text-blue-600"
          emptyMessage="Chưa có sản phẩm mới nào"
          onViewAll={() => console.log("View all products")}
        />

        <ActivityFeedCard
          title="Đơn hàng mới"
          items={recentOrders}
          icon="🛒"
          color="bg-green-500/10 text-green-600"
          emptyMessage="Chưa có đơn hàng mới nào"
          onViewAll={() => console.log("View all orders")}
        />

        <ActivityFeedCard
          title="Bình luận mới"
          items={recentComments}
          icon="💬"
          color="bg-purple-500/10 text-purple-600"
          emptyMessage="Chưa có bình luận mới nào"
          onViewAll={() => console.log("View all comments")}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <ActivityFeedCard
          title="Sản phẩm hết hàng"
          items={outOfStockProducts}
          icon="⚠️"
          color="bg-red-500/10 text-red-600"
          emptyMessage="Không có sản phẩm nào hết hàng"
          onViewAll={() => console.log("View out of stock")}
        />

        <ActivityFeedCard
          title="Sắp hết hàng"
          items={lowStockProducts}
          icon="📉"
          color="bg-orange-500/10 text-orange-600"
          emptyMessage="Không có sản phẩm nào sắp hết hàng"
          onViewAll={() => console.log("View low stock")}
        />

        <ActivityFeedCard
          title="Thành viên mới"
          items={newUsers}
          icon="👤"
          color="bg-indigo-500/10 text-indigo-600"
          emptyMessage="Chưa có thành viên mới nào"
          onViewAll={() => console.log("View new users")}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Revenue Chart */}
        <ChartCard title="Biểu đồ doanh thu theo tháng" className="lg:col-span-2">
          {loading ? (
            <div className="h-80 bg-gray-100 rounded-xl animate-pulse"></div>
          ) : (
            <div className="h-80">
              <Line data={revenueChartData} options={{ ...chartOptions, scales: { y: { beginAtZero: true } } }} />
            </div>
          )}
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order Status Chart */}
        <ChartCard title="Trạng thái đơn hàng">
          {loading ? (
            <div className="h-80 bg-gray-100 rounded-xl animate-pulse"></div>
          ) : (
            <div className="h-80">
              <Doughnut data={orderStatusChartData} options={chartOptions} />
            </div>
          )}
        </ChartCard>

        {/* Categories Chart */}
        <ChartCard title="Phân bố sản phẩm theo danh mục">
          {loading ? (
            <div className="h-80 bg-gray-100 rounded-xl animate-pulse"></div>
          ) : (
            <div className="h-80">
              <Bar
                data={categoryChartData}
                options={{
                  ...chartOptions,
                  scales: {
                    y: {
                      beginAtZero: true,
                      grid: {
                        color: "rgba(0, 0, 0, 0.05)",
                      },
                    },
                    x: {
                      grid: {
                        display: false,
                      },
                    },
                  },
                }}
              />
            </div>
          )}
        </ChartCard>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Thao tác nhanh</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: "Thêm sản phẩm", icon: "➕", color: "bg-blue-500", link: "/admin/products/add" },
            { name: "Quản lý đơn hàng", icon: "📋", color: "bg-green-500", link: "/admin/orders" },
            { name: "Thêm danh mục", icon: "📁", color: "bg-purple-500", link: "/admin/categories/add" },
            { name: "Xem báo cáo", icon: "📊", color: "bg-orange-500", link: "/admin/reports" },
          ].map((action, index) => (
            <button
              key={index}
              className={`${action.color} hover:opacity-90 text-white p-4 rounded-xl font-medium transition-all transform hover:scale-105 shadow-lg`}
            >
              <div className="text-2xl mb-2">{action.icon}</div>
              <div className="text-sm">{action.name}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
})

export default MainContent
