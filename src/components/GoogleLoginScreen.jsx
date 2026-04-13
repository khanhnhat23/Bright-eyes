import React from "react";
import logoImage from "../assets/logo.png"; // ✅ Đảm bảo logo đúng đường dẫn

export default function GoogleLoginScreen({ onLoginSuccess }) {
  // ✅ Hàm xử lý đăng nhập Google
  const handleGoogleLogin = async () => {
    try {
      console.log("Đăng nhập Google thành công!");
      onLoginSuccess(); // ✅ Gọi callback để App biết là đã đăng nhập
    } catch (error) {
      console.error("Lỗi đăng nhập Google:", error);
    }
  };

  // ✅ Hàm xử lý đăng nhập Guest
  const handleGuestLogin = () => {
    console.log("Đăng nhập dưới dạng khách");
    onLoginSuccess(); // ✅ Cũng vào app chính
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-white via-blue-50 to-gray-100 px-4">
      {/* Logo */}
      <img
        src={logoImage}
        alt="Bright Eyes Logo"
        className="w-24 h-24 mb-6 object-contain"
      />

      {/* Tiêu đề */}
      <h1 className="text-2xl font-semibold text-gray-900 mb-2">
        Welcome to Bright Eyes
      </h1>

      {/* Mô tả ngắn */}
      <p className="text-gray-600 mb-8 text-center max-w-sm">
        Your EyeTech solution for better vision care
      </p>

      {/* Nút đăng nhập Google */}
      <button
        onClick={handleGoogleLogin}
        className="flex items-center justify-center w-72 py-3 border border-gray-300 rounded-lg shadow-sm bg-white hover:bg-gray-50 transition"
      >
        <img
          src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
          alt="Google Logo"
          className="w-5 h-5 mr-3"
        />
        <span className="text-gray-700 font-medium">
          Continue with Google
        </span>
      </button>

      {/* Dòng chia tách */}
      <div className="flex items-center my-6 w-72">
        <div className="flex-1 h-px bg-gray-300"></div>
        <span className="px-3 text-gray-400 text-sm">or</span>
        <div className="flex-1 h-px bg-gray-300"></div>
      </div>

      {/* Nút Guest */}
      <button
        onClick={handleGuestLogin}
        className="text-gray-700 font-medium hover:underline"
      >
        Continue as Guest
      </button>

      {/* Điều khoản */}
      <p className="text-gray-400 text-xs text-center mt-8 max-w-xs">
        By continuing, you agree to our{" "}
        <a href="#" className="underline hover:text-gray-600">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="#" className="underline hover:text-gray-600">
          Privacy Policy
        </a>
      </p>
    </div>
  );
}
