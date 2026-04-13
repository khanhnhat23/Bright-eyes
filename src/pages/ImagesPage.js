import React, { useRef, useEffect, useState } from "react";
import {
  Camera,
  Info,
  Globe,
  Volume2,
  RefreshCcw,
  Upload,
} from "lucide-react";
import imageGuide from "../assets/image_guide.png";

export default function ImagesPage() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [showGuide, setShowGuide] = useState(false);
  const [facingMode, setFacingMode] = useState("environment");
  const streamRef = useRef(null);

  // Bật camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode },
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

  // Đổi camera
  const toggleCamera = async () => {
    stopCamera();
    setFacingMode((prev) =>
      prev === "environment" ? "user" : "environment"
    );
  };

  // Tải ảnh lên
  const handleUpload = () => {
    alert("Tính năng tải ảnh lên đang được phát triển!");
  };

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [facingMode]);

  // Ẩn nút SOS khi hướng dẫn bật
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
      <div className="fixed inset-0 bg-white flex flex-col items-center justify-center overflow-hidden z-[9999]">
        {/* Thanh tiêu đề */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3 shadow bg-white z-10">
          <h1 className="text-base font-semibold text-gray-800">
            Chế độ Hình ảnh
          </h1>

          <div className="flex items-center gap-3">
            <button
              className="p-2 rounded-full hover:bg-gray-100 transition"
              title="Ngôn ngữ"
            >
              <Globe className="w-5 h-5 text-gray-700" />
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

        <div className="flex flex-col items-center justify-center flex-1 w-full px-6 text-center">
          <img
            src={imageGuide}
            alt="Hướng dẫn nhận diện hình ảnh"
            className="w-48 h-48 mb-6 mt-16"
          />

          <div className="text-gray-700 text-[16px] leading-relaxed w-full max-w-2xl">
            <p>
              Hướng camera vào một bức ảnh hoặc cảnh vật mà bạn muốn hệ thống phân tích.
              <br />
              <br />
              Hệ thống sẽ tự động nhận diện đối tượng, màu sắc và bối cảnh trong hình.
              <br />
              <br />
              Đảm bảo ánh sáng tốt và giữ máy ảnh ổn định để có kết quả chính xác nhất.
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
             <h1 className="text-lg font-semibold">Hình ảnh</h1>
     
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
     

{/* Hiệu ứng fade mờ phía dưới header */}
<div className="absolute top-[56px] left-0 right-0 h-10 bg-gradient-to-b from-white/80 to-transparent pointer-events-none z-30"></div>


    {/* Nút điều khiển nằm trên video */}
<div
  className="absolute bottom-[180px] left-1/2 transform -translate-x-1/2 
              flex items-center justify-center gap-6 z-[9999]
              bg-black/30 backdrop-blur-md px-6 py-4 rounded-full shadow-2xl"
>
  {/* Âm thanh */}
  <button className="w-12 h-12 rounded-full bg-black/70 text-white flex items-center justify-center shadow hover:bg-black/90 transition">
    <Volume2 className="w-6 h-6" />
  </button>

  {/* Đổi camera */}
  <button
    onClick={toggleCamera}
    className="w-12 h-12 rounded-full bg-white/80 flex items-center justify-center border border-gray-300 shadow hover:bg-white transition"
  >
    <RefreshCcw className="w-6 h-6 text-gray-800" />
  </button>

  {/* Nút chụp ảnh */}
  <button
    onClick={capturePhoto}
    disabled={!cameraActive}
    className="w-20 h-20 rounded-full bg-white/90 border-4 border-gray-200 shadow-lg active:scale-95 transition flex items-center justify-center"
  >
    <div className="w-10 h-10 rounded-full bg-gray-800" />
  </button>

  {/* Upload */}
  <button
    onClick={handleUpload}
    className="w-12 h-12 rounded-full bg-white/80 flex items-center justify-center border border-gray-300 shadow hover:bg-white transition"
  >
    <Upload className="w-6 h-6 text-gray-800" />
  </button>

  {/* Bật/tắt camera */}
  <button
    onClick={cameraActive ? stopCamera : startCamera}
    className={`w-12 h-12 rounded-full flex items-center justify-center shadow transition ${
      cameraActive
        ? "bg-blue-600/90 hover:bg-blue-700/90"
        : "bg-gray-500/70 hover:bg-gray-600/80"
    }`}
  >
    <Camera className="w-6 h-6 text-white" />
  </button>
</div>



      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
