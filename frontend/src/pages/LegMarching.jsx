// src/pages/LegMarching.jsx
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../lib/AuthContext";
import { useNavigate } from "react-router-dom";

const MARCHING_HTTP_BASE = "https://leg-marching-model.onrender.com";
const MARCHING_WS_BASE = "wss://leg-marching-model.onrender.com/ws";

export default function LegMarching() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const videoRef = useRef(null);
  const streamingRef = useRef(false);
  const canvasRef = useRef(null);
  const wsRef = useRef(null);
  const frameCapCanvasRef = useRef(null);
  const rafIdRef = useRef(null);
  const streamRef = useRef(null);

  const [streaming, setStreaming] = useState(false);
  const [wsStatus, setWsStatus] = useState("disconnected");
  const [message, setMessage] = useState(
    "When you start, we'll use your camera to guide your leg marching form."
  );
  const [liveReps, setLiveReps] = useState(0);
  const [liveTime, setLiveTime] = useState(0);
  const [lastLandmarks, setLastLandmarks] = useState([]);
  const [wsReady, setWsReady] = useState(false);
  const [wsRtt, setWsRtt] = useState(null);

  const authUserId = isAuthenticated ? user?.uid : null;

  const ensureLogin = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return false;
    }
    return true;
  };

  const POSE_CONNECTIONS = [
    [11,12],[11,13],[13,15],[12,14],[14,16],
    [11,23],[12,24],[23,24],
    [23,25],[25,27],[27,29],[29,31],
    [24,26],[26,28],[28,30],[30,32],
  ];
  const HIGHLIGHT_JOINTS = new Set([23,24,25,26,27,28]);

  const drawLoop = () => {
    if (!streamingRef.current) return;
    rafIdRef.current = requestAnimationFrame(drawLoop);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const frameCapCanvas = frameCapCanvasRef.current;
    
    if (!video || !canvas || !frameCapCanvas) return;

    if (video.videoWidth && canvas.width !== video.videoWidth) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      frameCapCanvas.width = video.videoWidth;
      frameCapCanvas.height = video.videoHeight;
    }

    const W = canvas.width;
    const H = canvas.height;
    if (!W || !H) return;

    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(video, -W, 0, W, H);
    ctx.restore();

    // Draw pose landmarks
    if (lastLandmarks.length === 33) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(79,142,247,0.85)";
      
      for (const [a, b] of POSE_CONNECTIONS) {
        const pa = lastLandmarks[a];
        const pb = lastLandmarks[b];
        if (pa.v < 0.3 || pb.v < 0.3) continue;
        ctx.beginPath();
        ctx.moveTo((1 - pa.x) * W, pa.y * H);
        ctx.lineTo((1 - pb.x) * W, pb.y * H);
        ctx.stroke();
      }

      for (let i = 0; i < 33; i++) {
        const p = lastLandmarks[i];
        if (p.v < 0.3) continue;
        const r = HIGHLIGHT_JOINTS.has(i) ? 7 : 4;
        ctx.beginPath();
        ctx.arc((1 - p.x) * W, p.y * H, r, 0, Math.PI * 2);
        ctx.fillStyle = HIGHLIGHT_JOINTS.has(i) ? "#23d18b" : "#fff";
        ctx.fill();
      }
    }

    // Send frame via WebSocket
    if (wsReady && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      setWsReady(false);
      wsRef.current._sendTs = performance.now();

      const capCtx = frameCapCanvas.getContext("2d");
      capCtx.drawImage(video, 0, 0);
      
      frameCapCanvas.toBlob((blob) => {
        if (!blob || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
          setWsReady(true);
          return;
        }
        blob.arrayBuffer().then(buf => {
          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(buf);
          } else {
            setWsReady(true);
          }
        });
      }, "image/jpeg", 0.7);
    }
  };

  const handleStartSession = async () => {
    const ok = await ensureLogin();
    if (!ok) return;

    // Check if video element is ready
    if (!videoRef.current) {
      setMessage("Video element not ready. Please try again.");
      console.error("videoRef.current is null");
      return;
    }

    console.log("Starting camera...");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
        audio: false,
      });

      console.log("Camera stream obtained:", stream);
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      console.log("Video playing");

      frameCapCanvasRef.current = document.createElement("canvas");
    } catch (err) {
      console.error("Camera error:", err);
      setMessage(
        err.name === "NotAllowedError"
          ? "Camera permission denied. Please allow camera access."
          : `Could not access camera: ${err.message}`
      );
      return;
    }

    try {
      console.log("Starting session on server...");
      const res = await fetch(`${MARCHING_HTTP_BASE}/start_session/${authUserId}`, {
        method: "POST",
      });
      const data = await res.json();
      console.log("Server response:", data);
      setMessage(data.message || "Session started");
    } catch (err) {
      console.error("Server error:", err);
      setMessage("Could not reach the server. Check if it's running.");
      // Stop camera if server fails
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      return;
    }

    // Open WebSocket
    try {
      console.log("Opening WebSocket connection...");
      const ws = new WebSocket(`${MARCHING_WS_BASE}/${authUserId}`);
      ws.binaryType = "arraybuffer";

      ws.onopen = () => {
        console.log("WebSocket connected");
        setWsReady(true);
        setWsStatus("connected");
      };

      ws.onmessage = (evt) => {
        const data = JSON.parse(evt.data);

        if (data.error) {
          console.error("Server error:", data.error);
          setMessage("Server: " + data.error);
          return;
        }

        setLiveReps(data.reps || 0);
        setLiveTime(data.elapsed || 0);
        setMessage(data.feedback || "");

        if (data.landmarks && data.landmarks.length === 33) {
          setLastLandmarks(data.landmarks);
        }

        if (ws._sendTs) {
          const rtt = Math.round(performance.now() - ws._sendTs);
          setWsRtt(rtt);
        }

        setWsReady(true);
      };

      ws.onerror = (e) => {
        console.error("[WS] error", e);
        setWsStatus("error");
        setMessage("WebSocket connection error. Check server.");
      };

      ws.onclose = () => {
        console.log("WebSocket closed");
        setWsReady(false);
        setWsStatus("disconnected");
      };

      wsRef.current = ws;
    } catch (err) {
      console.error("WebSocket error:", err);
      setMessage("WebSocket connection failed: " + err.message);
      // Stop camera if WebSocket fails
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      return;
    }

    streamingRef.current = true;
    setStreaming(true);
    setMessage("Session active. Start marching!");
    console.log("Starting draw loop...");
    drawLoop();
  };

  const handleStopSession = async () => {
    streamingRef.current = false;
    setStreaming(false);

    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setLastLandmarks([]);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    try {
      const res = await fetch(`${MARCHING_HTTP_BASE}/stop_session/${authUserId}`, {
        method: "POST",
      });
      const data = await res.json();
      setMessage(data.message || "Session saved");
    } catch (err) {
      setMessage("Error saving session.");
    }

    setWsStatus("disconnected");
  };

  useEffect(() => {
    return () => {
      streamingRef.current = false;
      if (wsRef.current) wsRef.current.close();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E8E7FF] to-[#C9D4FF] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl rounded-[32px] shadow-2xl bg-white/80 backdrop-blur-md border border-[#E6E2FF] px-6 py-8 md:px-10 md:py-10">
        {/* Back Button */}
        <button
          onClick={() => navigate("/physio-exercise-select")}
          className="mb-6 flex items-center gap-2 text-[#17153B] hover:text-[#4B3BCB] transition-colors"
        >
          <span>←</span>
          <span className="font-medium">Back to Exercises</span>
        </button>
        
        <div className="grid md:grid-cols-[1.3fr_1fr] gap-10">
        {/* Left side */}
        <div className="flex flex-col justify-center gap-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-[#4B3BCB] shadow-sm w-fit">
            Live Physiotherapy
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#17153B]">
              Leg Marching Exercise with AI‑guided form
            </h1>
            <p className="text-sm md:text-base text-slate-700 max-w-md">
              Sit comfortably and position yourself so your full body is visible. 
              When you start, our AI will analyze your leg movements in real time.
            </p>
          </div>

          <div className="rounded-2xl bg-[#17153B] text-white/90 px-4 py-3 text-sm">
            {message}
          </div>

          {/* Stats */}
          {streaming && (
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 p-4 text-center">
                <div className="text-3xl font-bold text-purple-600">{liveReps}</div>
                <div className="text-xs text-purple-700 mt-1">Reps</div>
              </div>
              <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 p-4 text-center">
                <div className="text-3xl font-bold text-blue-600">{liveTime}</div>
                <div className="text-xs text-blue-700 mt-1">Seconds</div>
              </div>
            </div>
          )}

          {wsStatus === "connected" && wsRtt !== null && (
            <div className="text-xs text-slate-500 flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              WebSocket: {wsRtt}ms RTT
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleStartSession}
              disabled={streaming}
              className="inline-flex items-center justify-center rounded-full px-7 py-3 text-sm font-medium bg-[#17153B] hover:bg-[#26235A] text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Start Marching Session
            </button>

            <button
              onClick={handleStopSession}
              disabled={!streaming}
              className="inline-flex items-center justify-center rounded-full px-7 py-3 text-sm font-medium bg-red-500 hover:bg-red-600 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Stop & Save Session
            </button>

            <button
              onClick={() => navigate("/leg-marching-progress")}
              className="inline-flex items-center justify-center rounded-full border border-[#4B3BCB40] text-[#17153B] bg-white/70 hover:bg-white text-sm px-5 py-2 font-medium transition-colors"
            >
              View Progress
            </button>
          </div>
        </div>

        {/* Right side: video + processed image */}
        <div className="relative h-64 md:h-full flex items-center justify-center">
          <div className="relative w-full max-w-sm h-64 md:h-72 rounded-[28px] bg-gradient-to-br from-[#7C6CFF] via-[#B78BFF] to-[#FFE6FF] shadow-2xl overflow-hidden flex items-center justify-center">
            <video
              ref={videoRef}
              className="hidden w-full h-full object-cover rounded-[28px]"
              autoPlay
              playsInline
              muted
            />
            <canvas 
              ref={canvasRef} 
              className="w-full h-full object-cover rounded-[28px]"
            />
            {!streaming && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
                <div className="text-5xl">🎥</div>
                <div className="text-sm">Press Start to begin</div>
              </div>
            )}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
