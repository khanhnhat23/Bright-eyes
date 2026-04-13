import React, { useRef, useEffect, useState } from "react";
import { Camera, Info, Globe } from "lucide-react";
import { Button } from "../components/ui/button";
import documentGuide from "../assets/document_guide.png";

export default function DocumentsPage() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [photo, setPhoto] = useState(null);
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

  // Chụp ảnh
  const capturePhoto = () => {
    if (!videoRef.current || !cameraActive) return;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const imageData = canvas.toDataURL("image/png");
    setPhoto(imageData);
  };

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);
 // Ẩn/hiện nút SOS khi bật hoặc tắt hướng dẫn
useEffect(() => {
  const sosElements = Array.from(document.querySelectorAll("button, div, span"))
    .filter((el) => el.textContent.trim() === "SOS");

  if (showGuide) {
    // Lưu display gốc vào thuộc tính tạm
    sosElements.forEach((el) => {
      el.dataset.originalDisplay = el.style.display || "";
      el.style.display = "none";
    });
  } else {
    // Khôi phục trạng thái hiển thị ban đầu
    sosElements.forEach((el) => {
      el.style.display = el.dataset.originalDisplay || "";
      delete el.dataset.originalDisplay;
    });
  }
}, [showGuide]);




  // ==========================
  // GIAO DIỆN HƯỚNG DẪN (FULLSCREEN, ẨN SOS)
  // ==========================
  if (showGuide) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center overflow-hidden">
        {/* Thanh tiêu đề */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3 shadow bg-white z-10">
          <h1 className="text-base font-semibold text-gray-800">Chế độ Tài liệu</h1>

          <div className="flex items-center gap-3">
            {/* 🌐 Icon ngôn ngữ */}
            <button
              className="p-2 rounded-full hover:bg-gray-100 transition"
              title="Ngôn ngữ"
            >
              <Globe className="w-5 h-5 text-gray-700" />
            </button>

            {/* ✖ Nút đóng */}
            <button
              onClick={() => setShowGuide(false)}
              className="p-2 rounded-full hover:bg-gray-100 transition"
              title="Đóng"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Nội dung chính (full màn hình, không SOS) */}
        <div className="flex flex-col items-center justify-center flex-1 w-full px-6 text-center">
          <img
            src={documentGuide}
            alt="Hướng dẫn tài liệu"
            className="w-48 h-48 mb-6 mt-16"
          />

          <div className="text-gray-700 text-[16px] leading-relaxed w-full max-w-2xl">
            <p>
              Hướng máy ảnh vào một tài liệu để hệ thống có thể đọc văn bản, bao gồm cả chữ viết tay.
              <br />
              <br />
              Tiếng bíp sẽ giúp bạn căn chỉnh máy ảnh cho đến khi tài liệu nằm đúng vị trí.
              <br />
              <br />
              Nếu gặp khó khăn, hãy giữ điện thoại theo chiều dọc hoặc nhấn nút{" "}
              <strong>"Chụp ảnh"</strong> để đọc văn bản trong khung hình.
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
  // GIAO DIỆN CHÍNH (KHÔNG CÓ SOS)
  // ==========================
  return (
    <div className="flex flex-col w-full h-screen bg-gray-100 relative overflow-hidden">
      {/* Thanh tiêu đề */}
      <div className="bg-white text-gray-800 flex items-center justify-between px-4 py-3 shadow">
        <h1 className="text-lg font-semibold">Tài liệu</h1>

        <div className="flex items-center gap-3">
          {/* 🌐 Ngôn ngữ */}
          <button
            className="p-2 rounded-full hover:bg-gray-100 transition"
            title="Ngôn ngữ"
          >
            <Globe className="w-5 h-5 text-gray-700" />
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

      {/* Camera */}
      <div className="flex-1 bg-black relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
      </div>

      {/* Nút chụp ảnh */}
      <button
        onClick={capturePhoto}
        disabled={!cameraActive}
        className={`fixed bottom-24 left-1/2 transform -translate-x-1/2 rounded-full border-[6px] ${
          cameraActive
            ? "bg-white border-gray-300 hover:bg-gray-200"
            : "bg-gray-400 border-gray-200"
        } w-20 h-20 shadow-2xl transition-all duration-300 z-50 active:scale-95`}
      >
        <div className="w-10 h-10 bg-gray-800 rounded-full mx-auto"></div>
      </button>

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

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
