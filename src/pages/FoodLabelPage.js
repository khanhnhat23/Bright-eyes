import React, { useRef, useEffect, useState } from "react";
import { Camera, Info, Flag } from "lucide-react";
import foodGuide from "../assets/food_guide.png"; // ảnh hướng dẫn nhãn thực phẩm

export default function FoodLabelPage() {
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
  // GIAO DIỆN HƯỚNG DẪN (FULLSCREEN)
  // ==========================
  if (showGuide) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center overflow-hidden">
        {/* Thanh tiêu đề */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3 shadow bg-white z-10">
          <h1 className="text-base font-semibold text-gray-800">Chế độ Nhãn thực phẩm</h1>

          <div className="flex items-center gap-3">
            <button
              className="p-2 rounded-full hover:bg-gray-100 transition"
              title="Quốc gia"
            >
              <Flag className="w-5 h-5 text-gray-700" />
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
            src={foodGuide}
            alt="Hướng dẫn nhãn thực phẩm"
            className="w-48 h-48 mb-6 mt-16"
          />

          <div className="text-gray-700 text-[16px] leading-relaxed w-full max-w-2xl">
            <p>
              Hướng máy ảnh vào phần nhãn thực phẩm (thành phần, giá trị dinh dưỡng, hoặc hạn sử dụng).
              <br />
              <br />
              Hệ thống sẽ tự động nhận diện chữ và các thông tin quan trọng trên bao bì.
              <br />
              <br />
              Đảm bảo ánh sáng đủ và nhãn không bị nhăn để đạt kết quả chính xác nhất.
            </p>
          </div>

          <button
            onClick={() => setShowGuide(false)}
            className="mt-10 bg-green-600 text-white font-medium px-10 py-3 rounded-full shadow hover:bg-green-700 transition"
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
        <h1 className="text-lg font-semibold">Nhãn thực phẩm</h1>

        <div className="flex items-center gap-3">
          {/* 🇻🇳 Đổi quốc gia */}
          <button
            className="p-2 rounded-full hover:bg-gray-100 transition"
            title="Đổi quốc gia"
          >
            <Flag className="w-5 h-5 text-gray-700" />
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
