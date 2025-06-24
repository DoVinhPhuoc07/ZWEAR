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

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        setLoading(true)

        // Simulate API calls - replace with your actual API endpoints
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
      } catch (error) {
        console.error("Error fetching statistics:", error)
        setError("Không thể tải dữ liệu thống kê. Vui lòng thử lại sau.")
      } finally {
        setLoading(false)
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

<<<<<<< HEAD
export default MainContent
=======
export default MainContent
>>>>>>> 1ed310f58a33b27b7b67d2460a69ee3b267f2b88
