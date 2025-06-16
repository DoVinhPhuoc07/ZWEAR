import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

export default function ConfirmAccount() {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState("Đang xác nhận tài khoản...");

  useEffect(() => {
    const email = searchParams.get("email");
    const token = searchParams.get("token");
    if (email && token) {
      axios
        .get(`http://localhost:8000/confirm-account?email=${email}&token=${token}`)
        .then((res) => setMessage(res.data.message))
        .catch((err) => {
          console.error("Lỗi xác nhận:", err);
          setMessage(
            err.response?.data?.message || "Xác nhận thất bại, vui lòng thử lại."
          );
        });
    } else {
      setMessage("Liên kết xác nhận không hợp lệ.");
    }
  }, [searchParams]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h2 className="text-2xl font-bold mb-4">Xác nhận tài khoản</h2>
      <p>{message}</p>
    </div>
  );
}