import React, { useRef, useEffect, useState } from "react";
import { Camera, Info, Globe, Mic, MicOff } from "lucide-react"; 
import { GoogleGenerativeAI } from "@google/generative-ai"; 

// --- CẤU HÌNH API KEY ---
const API_KEY = "AIzaSyCHKEPMx9vMd0EtDo8USpu0ifhSh7elpUw"; 
const genAI = new GoogleGenerativeAI(API_KEY);

// Sử dụng link ảnh online thay cho file local để tránh lỗi build
const TEXT_GUIDE_URL = "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?q=80&w=1171&auto=format&fit=crop";

export default function TextPage() {
  const videoRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  
  // OCR State
  const [recognizedText, setRecognizedText] = useState("Đang chờ văn bản...");
  const streamRef = useRef(null);
  const workerRef = useRef(null);
  const processingRef = useRef(false);

  // AI & Voice State
  const [isListening, setIsListening] = useState(false);
  const [aiMode, setAiMode] = useState(false); 

  // TTS Ref
  const voiceRef = useRef(null);

  // --- 1. TTS SETUP ---
  const loadVoices = () =>
    new Promise((resolve) => {
      const voices = speechSynthesis.getVoices();
      if (voices.length > 0) {
        resolve(voices);
        return;
      }
      const interval = setInterval(() => {
        const v = speechSynthesis.getVoices();
        if (v.length > 0) {
          clearInterval(interval);
          resolve(v);
        }
      }, 100);
    });

  const initTTS = async () => {
    const voices = await loadVoices();
    voiceRef.current =
      voices.find((v) => v.lang === "vi-VN") ||
      voices.find((v) => v.lang && v.lang.startsWith && v.lang.startsWith("vi")) ||
      voices[0];
    console.log("VOICE READY:", voiceRef.current);
  };

  const speak = (text) => {
    if (!text || text.trim() === "") return;
    let clean = text.replace(/[*#]/g, "").replace(/\n+/g, " ").replace(/\s{2,}/g, " ").trim();
    if (speechSynthesis.speaking) speechSynthesis.cancel();
    
    const utter = new SpeechSynthesisUtterance(clean);
    utter.voice = voiceRef.current;
    utter.lang = "vi-VN";
    utter.rate = 1.05;
    speechSynthesis.speak(utter);
  };

  // --- 2. AI LOGIC ---
  const startListening = () => {
    setAiMode(true); 
    speak("Tôi đang nghe...");

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Trình duyệt không hỗ trợ nhận diện giọng nói.");
      setAiMode(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'vi-VN';
    recognition.continuous = false;

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = async (event) => {
      const userQuestion = event.results[0][0].transcript;
      setRecognizedText(`Bạn hỏi: "${userQuestion}"`);
      await runGemini(userQuestion);
    };

    recognition.onerror = (event) => {
      console.error("Mic Error:", event.error);
      setIsListening(false);
      setAiMode(false); 
      speak("Không nghe rõ.");
    };

    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const runGemini = async (userQuestion) => {
    setRecognizedText("AI đang suy nghĩ...");
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const currentOCRText = recognizedText.startsWith("Bạn hỏi") ? "" : recognizedText;
      
      const prompt = `
        Tôi đang dùng camera đọc văn bản.
        Nội dung văn bản trên màn hình đang là: "${currentOCRText}".
        Người dùng hỏi: "${userQuestion}".
        Hãy trả lời ngắn gọn (dưới 50 từ) bằng tiếng Việt để tôi đọc to.
      `;

      const result = await model.generateContent(prompt);
      const aiResponse = result.response.text();

      setRecognizedText(`AI: ${aiResponse}`);
      speak(aiResponse); 

    } catch (error) {
      console.error("Gemini Error:", error);
      speak("Mất kết nối AI.");
      setRecognizedText("Lỗi kết nối.");
    } finally {
      setTimeout(() => setAiMode(false), 5000);
    }
  };

  // --- 3. OCR INIT (FIXED: Load from CDN) ---
  const loadTesseractScript = () => {
    return new Promise((resolve, reject) => {
      if (window.Tesseract) {
        resolve(window.Tesseract);
        return;
      }
      const script = document.createElement('script');
      script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      script.async = true;
      script.onload = () => resolve(window.Tesseract);
      script.onerror = (e) => reject(e);
      document.body.appendChild(script);
    });
  };

  const initOCR = async () => {
    try {
      const Tesseract = await loadTesseractScript();
      // Tesseract v5: createWorker không cần arguments, load language sau hoặc trong params
      // Sử dụng cách viết chuẩn v5 để load tiếng Việt
      workerRef.current = await Tesseract.createWorker('vie');
      console.log("OCR READY");
    } catch (err) {
      console.error("Lỗi khởi tạo OCR:", err);
      setRecognizedText("Lỗi tải thư viện OCR");
    }
  };

  // --- 4. CAMERA & IMAGE PROCESSING ---
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        const canvas = document.getElementById("highlightCanvas");
        if (canvas && videoRef.current) {
          canvas.width = videoRef.current.videoWidth;
          canvas.height = videoRef.current.videoHeight;
        }
      };
      streamRef.current = stream;
      setCameraActive(true);
    } catch (error) {
      alert("Không thể bật camera!");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/png");
  };

  const cropFixedArea = (frame) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = frame;
      img.onload = () => {
        const vid = videoRef.current;
        const x = Math.round(vid.videoWidth * 0.20);
        const y = Math.round(vid.videoHeight * 0.35);
        const w = Math.round(vid.videoWidth * 0.60);
        const h = Math.round(vid.videoHeight * 0.30);
        
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, x, y, w, h, 0, 0, w, h);
        resolve({ dataUrl: c.toDataURL("image/png"), region: { x, y, w, h } });
      };
      img.onerror = () => resolve({ dataUrl: frame, region: null });
    });
  };

  const detectText = async () => {
    if (!workerRef.current || processingRef.current || !cameraActive || aiMode) return;
    
    processingRef.current = true;
    const frame = captureFrame();
    if (!frame) { processingRef.current = false; return; }

    try {
      const { dataUrl, region } = await cropFixedArea(frame);
      if (!region) { processingRef.current = false; return; }

      const result = await workerRef.current.recognize(dataUrl);
      const text = (result?.data?.text || "").trim();
      
      if (text.length > 3) { // Chỉ đọc nếu chuỗi dài > 3 ký tự
        if (text !== recognizedText && !aiMode) {
          setRecognizedText(text);
          speak(text);
        }
      }
    } catch (err) { console.error(err); }
    processingRef.current = false;
  };

  // --- 6. EFFECTS ---
  useEffect(() => {
    let intervalId = null;
    let mounted = true;

    (async () => {
      await initTTS();
      await initOCR(); // Gọi hàm OCR mới
      if (mounted) await startCamera();
      
      setTimeout(() => speak("Sẵn sàng"), 800);
      intervalId = setInterval(detectText, 1500);
    })();

    return () => {
      mounted = false;
      if (intervalId) clearInterval(intervalId);
      stopCamera();
      if (workerRef.current) {
        // Tesseract v5: terminate() vẫn giữ nguyên
        workerRef.current.terminate(); 
      }
    };
  }, []);

  // --- UI RENDER ---
  return (
    <div className="flex flex-col w-full h-screen bg-gray-100 relative overflow-hidden">
      {/* HEADER */}
      <div className="bg-white text-gray-800 flex items-center justify-between px-4 py-3 shadow z-10">
        <h1 className="text-lg font-semibold">
           {aiMode ? "🤖 AI Chat Mode" : "📷 OCR Mode"}
        </h1>
        <div className="flex gap-3">
          <button className="p-2 rounded-full hover:bg-gray-200"><Globe className="w-5 h-5" /></button>
          <button onClick={() => setShowGuide(true)} className="p-2 rounded-full hover:bg-gray-200"><Info className="w-5 h-5" /></button>
        </div>
      </div>

      {/* CAMERA VIEWPORT */}
      <div className="flex-1 bg-black relative">
        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
        <canvas id="highlightCanvas" className="absolute top-0 left-0 w-full h-full pointer-events-none"></canvas>
        
        {!aiMode && (
           <div className="absolute border-4 border-yellow-400 rounded-xl pointer-events-none"
             style={{ width: "60%", height: "30%", left: "20%", top: "35%" }}>
           </div>
        )}

        <div className="absolute bottom-0 w-full bg-black/70 text-white p-4 text-lg max-h-[40%] overflow-y-auto min-h-[80px]">
          {recognizedText}
        </div>
      </div>

      {/* CONTROLS */}
      <div className="fixed bottom-28 right-5 flex flex-col gap-4">
        <button
          onClick={startListening}
          disabled={isListening}
          className={`rounded-full p-4 shadow-lg transition-all transform hover:scale-110 
            ${isListening ? "bg-red-500 animate-pulse" : "bg-blue-600"} text-white`}
        >
          {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </button>

        <button
          onClick={cameraActive ? stopCamera : startCamera}
          className={`rounded-full p-4 shadow-lg 
            ${cameraActive ? "bg-gray-800" : "bg-green-600"} text-white`}
        >
          <Camera className="w-6 h-6" />
        </button>
      </div>

      {/* GUIDE MODAL */}
      {showGuide && (
        <div className="fixed inset-0 bg-white/95 flex flex-col items-center justify-center z-50">
           <img src={TEXT_GUIDE_URL} className="w-full max-w-md h-64 object-contain my-10" alt="guide" />
           <p className="px-8 text-center mb-8 text-gray-800">
             Hướng camera vào văn bản để đọc. <br/>
             Hoặc nhấn nút <b>Microphone</b> màu xanh để hỏi AI.
           </p>
           <button onClick={() => setShowGuide(false)} className="bg-blue-600 text-white px-10 py-3 rounded-full hover:bg-blue-700 transition-colors">Đã hiểu</button>
        </div>
      )}
    </div>
  );
}