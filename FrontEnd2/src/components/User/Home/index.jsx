"use client"

import { useEffect, useState } from "react"
import Banner from "./Banner"
import NewArrivals from "./NewArrivals"
import Discount from "./Discount"
import Shop from "./Shop"
import Annocument from "./Annocument"
import Wrapper from "./Wrapper"
import Loading from "../ui/Loading"
import { ToastContainer } from "react-toastify"

export default function Home() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 1200)

    return () => clearTimeout(timer)
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <Loading />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Hero Banner */}
      <section className="px-4 sm:px-6 lg:px-8 pt-8">
        <div className="max-w-7xl mx-auto">
          <Banner />
        </div>
      </section>

      {/* Main Content */}
      <main className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-16">
          {/* New Arrivals Section */}
          <section className="scroll-mt-20" id="new-arrivals">
            <NewArrivals />
          </section>

          {/* Discount Section */}
          <section className="scroll-mt-20" id="discount">
            <Discount />
          </section>

          {/* Featured Products Section */}
          <section className="scroll-mt-20" id="featured">
            <Shop />
          </section>

          {/* Announcement Section */}
          <section className="scroll-mt-20" id="announcement">
            <Annocument />
          </section>

          {/* Services Section */}
          <section className="scroll-mt-20 pb-16" id="services">
            <Wrapper />
          </section>
        </div>
      </main>

      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        className="mt-16"
      />

      {/* Scroll to Top Button */}
      {/* <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-110 z-50"
        aria-label="Scroll to top"
      >
        <i className="fas fa-arrow-up text-lg"></i>
      </button> */}
    </div>
  )
}
