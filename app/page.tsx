"use client";

import React, { useState, useEffect, useRef } from "react";
import Vapi from "@vapi-ai/web";
import {
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Bot,
  Sparkles,
  ShieldCheck,
  Radio,
} from "lucide-react";

function VoiceCallPage() {
  const [callStatus, setCallStatus] = useState<"idle" | "connecting" | "active">("idle");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const vapiRef = useRef<Vapi | null>(null);
  useEffect(() => {
    const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    if (!publicKey) {
      setErrorMsg("Vapi Public Key missing hai! .env.local file check karein.");
      return;
    }

    const vapi = new Vapi(publicKey);
    vapiRef.current = vapi;

    vapi.on("call-start", () => {
      setCallStatus("active");
      setCallSeconds(0);
      setIsMuted(false);
      setErrorMsg("");
    });

    vapi.on("call-end", () => {
      setCallStatus("idle");
      setIsSpeaking(false);
      setIsMuted(false);
      setCallSeconds(0);
    });

    vapi.on("speech-start", () => setIsSpeaking(true));
    vapi.on("speech-end", () => setIsSpeaking(false));

    vapi.on("error", (err) => {
      console.error("Vapi Error:", err);
      setCallStatus("idle");
      setErrorMsg("Call connect nahi ho saki. Internet ya Mic permission check karein.");
    });

    return () => {
      vapi.stop();
    };
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (callStatus === "active") {
      timer = setInterval(() => {
        setCallSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [callStatus]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const secs = (totalSeconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const startCall = async () => {
    const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;
    if (!assistantId || !vapiRef.current) {
      setErrorMsg("Assistant ID missing hai! .env.local file check karein.");
      return;
    }

    try {
      setCallStatus("connecting");
      setErrorMsg("");
      await vapiRef.current.start(assistantId);
    } catch (err) {
      setCallStatus("idle");
      setErrorMsg("Microphone ki permission allow karein.");
    }
  };

  const endCall = () => {
    if (vapiRef.current) {
      vapiRef.current.stop();
      setCallStatus("idle");
    }
  };

  const toggleMute = () => {
    if (!vapiRef.current) return;
    const nextMuteState = !isMuted;
    vapiRef.current.setMuted(nextMuteState);
    setIsMuted(nextMuteState);
  };
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/40 to-slate-100 flex flex-col items-center justify-center p-4 text-slate-800">
      <div className="w-full max-w-sm bg-white rounded-[2rem] shadow-2xl shadow-slate-200/80 border border-slate-100 overflow-hidden transition-all duration-500">
        
        <div className="px-6 pt-6 pb-3 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              {callStatus === "active" ? "Live Call" : "AI Online"}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            <span>irahimtech.com</span>
          </div>
        </div>

        {callStatus !== "active" ? (
          <div className="p-8 flex flex-col items-center text-center">
            <div className="relative mb-6">
              {callStatus === "connecting" && (
                <span className="absolute inset-0 rounded-full bg-blue-400/20 animate-ping" />
              )}
              <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-200 relative z-10">
                <Bot className="w-14 h-14 text-white" />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 mb-1">
              i Rahim Tech Assistant
            </h1>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              {callStatus === "connecting"
                ? "AI Agent se call connect ho rahi hai..."
                : "i Rahim Tech k personal AI agent se direct voice call par baat karne ke liye button dabayein."}
            </p>

            <div className="w-full grid grid-cols-2 gap-2.5 mb-8">
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex flex-col items-center">
                <Radio className="w-4 h-4 text-blue-600 mb-1" />
                <span className="text-xs font-semibold text-slate-700">HD Voice</span>
                <span className="text-[11px] text-slate-400">Urdu / Hindi</span>
              </div>
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex flex-col items-center">
                <ShieldCheck className="w-4 h-4 text-emerald-600 mb-1" />
                <span className="text-xs font-semibold text-slate-700">Private Line</span>
                <span className="text-[11px] text-slate-400">Family Access</span>
              </div>
            </div>

            {errorMsg && (
              <div className="w-full bg-red-50 text-red-600 text-xs p-3 rounded-xl mb-5 border border-red-100">
                {errorMsg}
              </div>
            )}

            <button
              onClick={startCall}
              disabled={callStatus === "connecting"}
              className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 active:scale-95 text-white font-semibold rounded-2xl shadow-lg shadow-emerald-200 flex items-center justify-center gap-3 transition-all text-base cursor-pointer"
            >
              <Phone className="w-5 h-5" />
              {callStatus === "connecting" ? "Connecting..." : "Rahim k AI Agent ko Call Karein"}
            </button>
          </div>
        ) : (
          <div className="p-8 bg-gradient-to-b from-blue-50/70 to-white flex flex-col items-center text-center">
            <div className="bg-white border border-slate-200/80 shadow-sm px-4 py-1.5 rounded-full mb-6">
              <span className="text-sm font-mono font-bold text-slate-700">
                {formatTime(callSeconds)}
              </span>
            </div>

            <div className="relative w-36 h-36 flex items-center justify-center mb-6">
              {isSpeaking && (
                <>
                  <span className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping" />
                  <span className="absolute inset-3 rounded-full bg-emerald-400/30 animate-pulse" />
                </>
              )}
              <div
                className={`w-28 h-28 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl relative z-10 ${
                  isSpeaking
                    ? "bg-gradient-to-tr from-emerald-500 to-teal-400 scale-105 shadow-emerald-200"
                    : "bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-blue-200"
                }`}
              >
                <Bot className="w-14 h-14 text-white" />
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-900 mb-1">
              Rahim Tech Assistant
            </h2>

            <div className="h-7 flex items-center justify-center mb-8">
              <span
                className={`text-xs font-semibold px-3.5 py-1 rounded-full transition-colors ${
                  isMuted
                    ? "bg-amber-100 text-amber-700"
                    : isSpeaking
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {isMuted
                  ? "Aapka Mic Mute Hai"
                  : isSpeaking
                  ? "AI Agent Bol Raha Hai..."
                  : "Agent Sun Raha Hai, Bolein..."}
              </span>
            </div>

            <div className="w-full flex items-center justify-center gap-4">
              <button
                onClick={toggleMute}
                className={`flex-1 py-4 px-4 rounded-2xl font-semibold flex items-center justify-center gap-2 border transition-all cursor-pointer active:scale-95 ${
                  isMuted
                    ? "bg-amber-50 border-amber-200 text-amber-700"
                    : "bg-slate-100 hover:bg-slate-200/70 border-slate-200 text-slate-700"
                }`}
              >
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                <span>{isMuted ? "Unmute" : "Mute"}</span>
              </button>

              <button
                onClick={endCall}
                className="flex-1 py-4 px-4 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-semibold rounded-2xl shadow-lg shadow-rose-200 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <PhoneOff className="w-5 h-5" />
                <span>End Call</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default VoiceCallPage;
