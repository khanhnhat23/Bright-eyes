import React from "react";
import { Link } from "react-router-dom";

export default function Menu() {
  return (
    <nav className="flex gap-6 bg-white shadow px-6 py-3 border-b">
      <Link to="/" className="text-gray-700 hover:text-blue-600 font-medium">
        Trang chủ
      </Link>
      <Link to="/documents" className="text-gray-700 hover:text-blue-600 font-medium">
        Tài liệu
      </Link>
      <Link to="/settings" className="text-gray-700 hover:text-blue-600 font-medium">
        Cài đặt
      </Link>
    </nav>
  );
}
