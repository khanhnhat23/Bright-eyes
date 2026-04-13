import React, { useState, useEffect, useRef } from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, X, FileText, Compass, Banknote, Barcode, Search, Image as ImageIcon,
  Eye, Clock, AlertCircle
} from "lucide-react";
import { Button } from "./components/ui/button";
import { Alert, AlertDescription } from "./components/ui/alert";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";
import logoImage from "./assets/logo.png";
import GoogleLoginScreen from "./components/GoogleLoginScreen";
import HomePage from "./pages/HomePage";
import DocumentsPage from "./pages/DocumentsPage";
import ExplorePage from "./pages/ExplorePage"; // 👈 thêm dòng này
import CurrencyPage from "./pages/CurrencyPage";
import FoodLabelPage from "./pages/FoodLabelPage";
import FindObjectPage from "./pages/FindObjectPage";
import ImagesPage from "./pages/ImagesPage";

function AppContent() {
  const [showSplash, setShowSplash] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(true);
  const [selectedItem, setSelectedItem] = useState("Văn bản");
  const [cameraActive, setCameraActive] = useState(false);
  const [showSOSAlert, setShowSOSAlert] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const navigate = useNavigate();

  // Splash screen
  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Menu
  const menuItems = [
    { id: 1, icon: FileText, label: "Văn bản" },
    { id: 2, icon: FileText, label: "Tài liệu" },
    { id: 3, icon: Compass, label: "Khám phá" },
    { id: 4, icon: Banknote, label: "Đơn vị tiền tệ" },
    { id: 5, icon: Barcode, label: "Nhãn thực phẩm" },
    { id: 6, icon: Search, label: "Tìm" },
    { id: 7, icon: ImageIcon, label: "Hình ảnh" },
  ];

  // Camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraActive(true);
      }
    } catch (error) {
      console.error("Lỗi camera:", error);
      toast.error("Không thể truy cập camera");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setCameraActive(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn && selectedItem === "Văn bản") startCamera();
    else stopCamera();
    return () => stopCamera();
  }, [isLoggedIn, selectedItem]);

  const handleMenuItemClick = (label) => {
    setSelectedItem(label);
    toast(`${label} đã được kích hoạt`);
    if (label === "Tài liệu") navigate("/documents");
    else if (label === "Văn bản") navigate("/");
    else if (label === "Khám phá") navigate("/explore");
    else if (label === "Đơn vị tiền tệ") navigate("/currency");
    else if (label === "Nhãn thực phẩm") navigate("/foodlabel");
    else if (label === "Tìm") navigate("/findobject");
    else if (label === "Hình ảnh") navigate("/images");
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setIsLoggedIn(true);
  };

  const handleSOS = () => {
    setShowSOSAlert(true);
    toast("🚨 SOS Alert Activated!");
    setTimeout(() => setShowSOSAlert(false), 3000);
  };

  return (
    <div className="w-full h-screen bg-black">
      <Toaster position="top-center" />
      <AnimatePresence mode="wait">
        {showSplash ? (
          <motion.div
            key="splash"
            className="flex items-center justify-center w-full h-screen bg-gradient-to-br from-gray-50 to-gray-100"
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.6 }}
          >
            <motion.img
              src={logoImage}
              alt="Bright Eyes Logo"
              className="w-72 h-72 object-contain"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
            />
          </motion.div>
        ) : !isLoggedIn ? (
          <motion.div
            key="login"
            className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <GoogleLoginScreen onLoginSuccess={handleLoginSuccess} />
          </motion.div>
        ) : (
          <motion.div
            key="main"
            className="h-screen w-full flex flex-col overflow-hidden bg-gray-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            {/* Header */}
            <header className="bg-gray-100 text-gray-900 px-5 py-3 flex items-center justify-between border-b border-gray-200 shadow-sm">
              <div className="flex items-center gap-3">
                <img src={logoImage} alt="logo" className="w-8 h-8" />
                <span className="text-base font-semibold">Bright Eyes</span>
              </div>
              <div className="flex items-center gap-3">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName} className="w-9 h-9 rounded-full border border-gray-300" />
                ) : (
                  <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {user?.displayName ? user.displayName.charAt(0) : "N"}
                  </div>
                )}
                <span className="text-sm font-medium">{user?.displayName || "Người dùng"}</span>
              </div>
            </header>

            {/* Main */}
            <div className="flex-1 flex relative overflow-hidden">
              <Routes>
                <Route path="/" element={<HomePage user={user} videoRef={videoRef} cameraActive={cameraActive} />} />
                <Route path="/documents" element={<DocumentsPage />} />
                <Route path="/explore" element={<ExplorePage />} /> {/* 👈 thêm dòng này */}
                 <Route path="/currency" element={<CurrencyPage />} />
                 <Route path="/foodlabel" element={<FoodLabelPage />} />
                 <Route path="/findobject" element={<FindObjectPage />} />
                 <Route path="/images" element={<ImagesPage />} />
              </Routes>

              {/* Sidebar */}
              <aside
                className={`absolute top-0 left-0 h-full bg-white shadow-md transition-transform duration-300 border-r border-gray-200 ${
                  menuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
                style={{ width: "260px" }}
              >
                <div className="p-4 flex items-center gap-3 border-b border-gray-200">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName} className="w-10 h-10 rounded-full border border-gray-300" />
                  ) : (
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                      {user?.displayName ? user.displayName.charAt(0) : "N"}
                    </div>
                  )}
                  <div>
                    <span className="text-gray-900 font-medium">{user?.displayName || "Người dùng"}</span>
                    <p className="text-sm text-gray-500">Bright Eyes</p>
                  </div>
                </div>
                <nav className="py-2">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isSelected = selectedItem === item.label;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleMenuItemClick(item.label)}
                        className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${
                          isSelected ? "bg-blue-100 text-blue-700 font-medium" : "text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </aside>

              {/* Toggle menu */}
              <Button
                onClick={() => setMenuOpen(!menuOpen)}
                className="absolute top-4 left-4 z-50 w-10 h-10 rounded-full bg-gray-800/80 hover:bg-gray-700 text-white"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>

              {/* SOS Alert */}
              {showSOSAlert && (
                <div className="absolute top-20 left-4 right-4 z-50">
                  <Alert className="bg-red-600 text-white border-red-700 shadow-lg">
                    <AlertCircle className="h-5 w-5 text-white" />
                    <AlertDescription className="text-white ml-2">
                      SOS Alert Activated! Emergency services have been notified.
                    </AlertDescription>
                  </Alert>
                </div>
              )}
            </div>

            {/* Bottom nav */}
            <footer className="bg-white border-t border-gray-200 shadow-inner">
              <div className="flex items-center justify-around py-3">
                <button className="flex flex-col items-center gap-1 px-6 py-2 hover:bg-gray-100 rounded-lg">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center shadow">
                    <Eye className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-sm text-gray-700">Xem</span>
                </button>
                <Button
                  onClick={handleSOS}
                  className="flex flex-col items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-8 py-2 rounded-lg shadow-lg animate-pulse"
                >
                  <div className="w-12 h-12 rounded-full bg-red-700 flex items-center justify-center shadow-inner">
                    <AlertCircle className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-sm">SOS</span>
                </Button>
                <button className="flex flex-col items-center gap-1 px-6 py-2 hover:bg-gray-100 rounded-lg">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-100 shadow">
                    <Clock className="w-6 h-6 text-gray-600" />
                  </div>
                  <span className="text-sm text-gray-700">Gần đây</span>
                </button>
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
