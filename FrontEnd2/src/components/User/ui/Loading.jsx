const Loading = () => {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      {/* Main Spinner */}
      <div className="relative">
        {/* Outer Ring */}
        <div className="w-20 h-20 border-4 border-blue-200 rounded-full animate-spin border-t-blue-600"></div>

        {/* Inner Ring */}
        <div
          className="absolute inset-2 w-12 h-12 border-4 border-purple-200 rounded-full animate-spin border-t-purple-600"
          style={{ animationDirection: "reverse", animationDuration: "1s" }}
        ></div>

        {/* Center Dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3 h-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full animate-pulse"></div>
        </div>
      </div>

      {/* Loading Text */}
      <div className="mt-6 text-center">
        <h3 className="text-lg font-semibold text-gray-700 mb-2">Đang tải...</h3>
        <p className="text-sm text-gray-500">Vui lòng chờ trong giây lát</p>
      </div>

      {/* Loading Dots */}
      <div className="flex gap-1 mt-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-bounce"
            style={{ animationDelay: `${i * 0.2}s` }}
          ></div>
        ))}
      </div>
    </div>
  )
}

export default Loading
