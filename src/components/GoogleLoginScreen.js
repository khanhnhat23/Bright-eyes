import React, { useState } from "react";
import { auth, provider, signInWithPopup } from "../firebase";
import logoImage from "../assets/logo.png";

export default function GoogleLoginScreen({ onLoginSuccess }) {
  const [user, setUser] = useState(null); // ✅ Lưu thông tin user sau khi đăng nhập

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      console.log("✅ Đăng nhập thành công:", user);

      setUser(user); // ✅ Lưu user vào state để hiển thị
      if (onLoginSuccess) onLoginSuccess(user);
    } catch (error) {
      console.error("❌ Lỗi đăng nhập Google:", error);
      alert("Đăng nhập thất bại. Vui lòng thử lại!");
    }
  };

  const handleGuestLogin = () => {
    console.log("🟢 Đăng nhập Guest");
    const guest = { displayName: "Guest", photoURL: null };
    setUser(guest);
    if (onLoginSuccess) onLoginSuccess(guest);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-white via-blue-50 to-gray-100 px-4">
      {/* Logo */}
      <img
        src={logoImage}
        alt="Bright Eyes Logo"
        className="w-24 h-24 mb-6 object-contain drop-shadow-md"
      />

      {/* Nếu user đã đăng nhập, hiển thị thông tin */}
      {user ? (
        <div className="flex flex-col items-center">
          <img
            src={
              user.photoURL ||
              "https://cdn-icons-png.flaticon.com/512/847/847969.png"
            }
            alt="User Avatar"
            className="w-20 h-20 rounded-full border-2 border-blue-400 shadow-md mb-4"
          />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            {user.displayName || "Guest"}
          </h2>
          <p className="text-gray-600 text-sm mb-8">
            Đăng nhập thành công! Chào mừng bạn đến với Bright Eyes 👋
          </p>
        </div>
      ) : (
        <>
          {/* Tiêu đề */}
          <h1 className="text-2xl font-semibold text-gray-900 mb-2 text-center">
            Welcome to Bright Eyes
          </h1>

          <p className="text-gray-600 mb-8 text-center max-w-sm">
            Your EyeTech solution for better vision care
          </p>

          {/* Nút đăng nhập Google */}
          <button
            onClick={handleGoogleLogin}
            className="flex items-center justify-center w-72 py-3 border border-gray-300 rounded-lg shadow-sm bg-white hover:bg-gray-50 transition active:scale-[0.98]"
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
          <p className="text-gray-400 text-xs text-center mt-8 max-w-xs leading-relaxed">
            By continuing, you agree to our{" "}
            <a href="#" className="underline hover:text-gray-600">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="underline hover:text-gray-600">
              Privacy Policy
            </a>
            .
          </p>
        </>
      )}
    </div>
  );
}
