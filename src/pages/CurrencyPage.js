import React, { useRef, useEffect, useState } from "react";
import { Camera, Info, Banknote } from "lucide-react"; // ✅ đổi từ DollarSign -> Banknote
import currencyGuide from "../assets/currency_guide.png"; // ảnh hướng dẫn tiền tệ

export default function CurrencyPage() {
  const videoRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const streamRef = useRef(null);

  // Bật camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraActive(true);
      }
    } catch (error) {
      alert("Không thể bật camera, vui lòng cấp quyền truy cập!");
    }
  };

  // Tắt camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCameraActive(false);
    }
  };

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  // Ẩn/hiện SOS khi bật hướng dẫn
  useEffect(() => {
    const sosElements = Array.from(document.querySelectorAll("button, div, span"))
      .filter((el) => el.textContent.trim() === "SOS");

    if (showGuide) {
      sosElements.forEach((el) => {
        el.dataset.originalDisplay = el.style.display || "";
        el.style.display = "none";
      });
    } else {
      sosElements.forEach((el) => {
        el.style.display = el.dataset.originalDisplay || "";
        delete el.dataset.originalDisplay;
      });
    }
  }, [showGuide]);

  // ==========================
  // GIAO DIỆN HƯỚNG DẪN
  // ==========================
  if (showGuide) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center overflow-hidden">
        {/* Thanh tiêu đề */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3 shadow bg-white z-10">
          <h1 className="text-base font-semibold text-gray-800">Chế độ Tiền tệ</h1>

          <div className="flex items-center gap-3">
            <button
              className="p-2 rounded-full hover:bg-gray-100 transition"
              title="Đơn vị tiền tệ"
            >
              <Banknote className="w-5 h-5 text-gray-700" /> {/* ✅ icon tờ tiền */}
            </button>

            <button
              onClick={() => setShowGuide(false)}
              className="p-2 rounded-full hover:bg-gray-100 transition"
              title="Đóng"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Nội dung hướng dẫn */}
        <div className="flex flex-col items-center justify-center flex-1 w-full px-6 text-center">
          <img
            src={currencyGuide}
            alt="Hướng dẫn nhận diện tiền tệ"
            className="w-48 h-48 mb-6 mt-16"
          />

          <div className="text-gray-700 text-[16px] leading-relaxed w-full max-w-2xl">
            <p>
              Hướng camera vào tờ tiền mà bạn muốn nhận diện. Hệ thống sẽ tự động xác định mệnh giá và quốc gia của tiền.
              <br />
              <br />
              Hãy đảm bảo ánh sáng tốt và mặt tiền rõ ràng để có kết quả chính xác nhất.
              <br />
              <br />
              Khi sẵn sàng, bạn có thể bắt đầu để hệ thống nhận dạng tiền tệ trực tiếp.
            </p>
          </div>

          <button
            onClick={() => setShowGuide(false)}
            className="mt-10 bg-blue-600 text-white font-medium px-10 py-3 rounded-full shadow hover:bg-blue-700 transition"
          >
            ✓ Tiếp tục
          </button>
        </div>
      </div>
    );
  }

  // ==========================
  // GIAO DIỆN CHÍNH
  // ==========================
  return (
    <div className="flex flex-col w-full h-screen bg-gray-100 relative overflow-hidden">
      {/* Thanh tiêu đề */}
      <div className="bg-white text-gray-800 flex items-center justify-between px-4 py-3 shadow">
        <h1 className="text-lg font-semibold">Tiền tệ</h1>

        <div className="flex items-center gap-3">
          {/* 💵 Đơn vị tiền */}
          <button
            className="p-2 rounded-full hover:bg-gray-100 transition"
            title="Đơn vị tiền tệ"
          >
            <Banknote className="w-5 h-5 text-gray-700" /> {/* ✅ icon tờ tiền */}
          </button>

          {/* ℹ️ Hướng dẫn */}
          <button
            onClick={() => setShowGuide(true)}
            className="p-2 rounded-full hover:bg-gray-100 transition"
            title="Hướng dẫn"
          >
            <Info className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>

      {/* Camera toàn màn hình */}
      <div className="flex-1 bg-black relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
      </div>

      {/* Nút bật/tắt camera */}
      <button
        onClick={cameraActive ? stopCamera : startCamera}
        className={`fixed bottom-28 right-5 rounded-full p-4 shadow-lg z-50 transition-all duration-300 ${
          cameraActive
            ? "bg-red-600 hover:bg-red-700"
            : "bg-green-600 hover:bg-green-700"
        }`}
      >
        <Camera className="w-6 h-6 text-white" />
      </button>
    </div>
  );
}
