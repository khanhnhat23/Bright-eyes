import React, { useRef, useEffect, useState } from "react";
import { Camera, Info, Armchair } from "lucide-react";
import findGuide from "../assets/find_guide.png";

export default function FindObjectPage() {
  const videoRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showObjectList, setShowObjectList] = useState(false);
  const [selectedObject, setSelectedObject] = useState("Bàn và chỗ ngồi");
  const streamRef = useRef(null);

  // ==========================
  // Bật/Tắt Camera
  // ==========================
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

  // ==========================
  // Ẩn/Hiện nút SOS khi bật/tắt hướng dẫn
  // ==========================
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
  // Danh sách đối tượng
  // ==========================
  const objectOptions = [
    "Bàn và chỗ ngồi",
    "Cửa chính và cửa sổ",
    "Cốc",
    "Chai, lọ và lon",
    "Đồ dùng và bộ đồ ăn",
    "Phương tiện vận tải",
    "Phòng tắm",
  ];

  // ==========================
  // GIAO DIỆN CHỌN ĐỒ VẬT
  // ==========================
  if (showObjectList) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col z-50">
        <div className="flex items-center justify-between px-4 py-3 shadow">
          <button
            onClick={() => setShowObjectList(false)}
            className="text-lg font-semibold text-gray-800"
          >
            ✕
          </button>
          <h1 className="text-lg font-semibold text-gray-800">Chọn đồ vật</h1>
          <button
            onClick={() => setShowObjectList(false)}
            className="text-blue-600 font-medium"
          >
            Lưu
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {objectOptions.map((item) => (
            <div
              key={item}
              onClick={() => setSelectedObject(item)}
              className="flex items-center justify-between px-5 py-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50"
            >
              <div className="flex items-center gap-4">
                <input
                  type="radio"
                  checked={selectedObject === item}
                  onChange={() => setSelectedObject(item)}
                  className="w-5 h-5 text-blue-600"
                />
                <span className="text-gray-800 text-[16px]">{item}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==========================
  // GIAO DIỆN HƯỚNG DẪN (ẨN SOS)
  // ==========================
  if (showGuide) {
    return (
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center overflow-hidden">
        {/* Thanh tiêu đề */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3 shadow bg-white z-10">
          <h1 className="text-base font-semibold text-gray-800">
            Chế độ Tìm đối tượng
          </h1>

          <div className="flex items-center gap-3">
            <button
              className="p-2 rounded-full hover:bg-gray-100 transition"
              title="Chọn đồ vật"
            >
              <Armchair className="w-5 h-5 text-gray-700" />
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
            src={findGuide}
            alt="Hướng dẫn tìm đối tượng"
            className="w-48 h-48 mb-6 mt-16"
          />

          <div className="text-gray-700 text-[16px] leading-relaxed w-full max-w-2xl">
            <p>
              Hướng camera vào đối tượng mà bạn muốn tìm kiếm, ví dụ: bàn, ghế,
              cửa sổ hoặc chai nước.
              <br />
              <br />
              Ứng dụng sẽ tự động phát hiện và nhận dạng đối tượng đó trên
              màn hình.
              <br />
              <br />
              Hãy đảm bảo ánh sáng tốt và giữ điện thoại ổn định để kết quả
              chính xác hơn.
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
        <h1 className="text-lg font-semibold">Tìm đối tượng</h1>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowObjectList(true)}
            className="p-2 rounded-full hover:bg-gray-100 transition"
            title="Chọn đồ vật"
          >
            <Armchair className="w-5 h-5 text-gray-700" />
          </button>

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
