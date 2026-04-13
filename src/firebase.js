// Import các hàm cần thiết từ Firebase SDK
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

// ⚠️ Không cần getAnalytics nếu bạn chưa cấu hình analytics, vì nó gây crash khi chạy local
// import { getAnalytics } from "firebase/analytics";

// Cấu hình Firebase (thông tin của bạn)
const firebaseConfig = {
  apiKey: "AIzaSyAC7ff-sVROTeOlyUTOazHFBe5Nh8WiVG4",
  authDomain: "bright-eyes-f778c.firebaseapp.com",
  projectId: "bright-eyes-f778c",
  storageBucket: "bright-eyes-f778c.appspot.com",
  messagingSenderId: "784838969057",
  appId: "1:784838969057:web:899accf42a1236910799a0",
};

// ✅ Khởi tạo Firebase
const app = initializeApp(firebaseConfig);

// ✅ Authentication
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// ✅ Export
export { app, auth, provider, signInWithPopup, signOut };
