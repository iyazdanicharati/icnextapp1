"use client";
import { useEffect, useRef } from "react";
import io from "socket.io-client";

export default function WebcamOnlyPage() {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideosContainerRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<any>(null);
  const peersRef = useRef<Record<string, RTCPeerConnection>>({});
  const remoteStreams = useRef<Map<string, MediaStream>>(new Map());
  const roomId = "main-room";

  useEffect(() => {
    async function init() {
      // اتصال سیگنالینگ
      socketRef.current = io("https://7da32fb552ed.ngrok-free.app", {
        transports: ["websocket"],
      });

      const pcConfig: RTCConfiguration = {
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      };

      // فقط تصویر، نه صدا
      const localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      // نمایش تصویر خود کاربر
      if (localVideoRef.current) localVideoRef.current.srcObject = localStream;

      socketRef.current.emit("join", roomId);

      socketRef.current.on("user-joined", (userId: string) => {
        createConnection(userId, pcConfig, localStream, true);
      });

      socketRef.current.on("offer", async ({ offer, sender }: { offer: RTCSessionDescriptionInit; sender: string }) => {
        await createConnection(sender, pcConfig, localStream, false, offer);
      });

      socketRef.current.on("answer", async ({ answer, sender }: { answer: RTCSessionDescriptionInit; sender: string }) => {
        const pc = peersRef.current[sender];
        if (pc) await pc.setRemoteDescription(new RTCSessionDescription(answer));
      });

      socketRef.current.on("ice-candidate", async ({ candidate, sender }: { candidate: RTCIceCandidateInit; sender: string }) => {
        const pc = peersRef.current[sender];
        if (!pc) return;
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.error("ICE candidate error:", err);
        }
      });
    }

    init();
    return () => {
      Object.values(peersRef.current).forEach(pc => pc.close());
      socketRef.current?.disconnect();
    };
  }, []);

  async function createConnection(
    peerId: string,
    config: RTCConfiguration,
    localStream: MediaStream,
    isInitiator: boolean,
    offer?: RTCSessionDescriptionInit
  ) {
    const pc = new RTCPeerConnection(config);
    peersRef.current[peerId] = pc;

    // فقط Track video اضافه می‌کنیم
    localStream.getTracks().forEach(track => {
      if (track.kind === "video") pc.addTrack(track, localStream);
    });

    pc.onicecandidate = e => {
      if (e.candidate)
        socketRef.current?.emit("ice-candidate", { candidate: e.candidate, roomId });
    };

    pc.ontrack = (event) => {
      const remoteStream = event.streams[0];
      if (!remoteStreams.current.has(peerId)) {
        remoteStreams.current.set(peerId, remoteStream);

        const videoEl = document.createElement("video");
        videoEl.srcObject = remoteStream;
        videoEl.autoplay = true;
        videoEl.playsInline = true;
        videoEl.muted = true; // همیشه بی‌صدا
        videoEl.className =
          "w-72 h-52 rounded-xl shadow-lg border border-gray-300 object-cover";

        const wrapper = document.createElement("div");
        wrapper.className =
          "relative bg-white/80 backdrop-blur rounded-xl p-2 flex flex-col items-center shadow-md";
        const label = document.createElement("span");
        label.textContent = peerId.slice(0, 5);
        label.className =
          "absolute top-1 left-1 text-xs font-semibold text-gray-700 bg-gray-100 px-1.5 rounded";
        wrapper.appendChild(label);
        wrapper.appendChild(videoEl);
        remoteVideosContainerRef.current?.appendChild(wrapper);
      }
    };

    if (isInitiator) {
      const offerDesc = await pc.createOffer();
      await pc.setLocalDescription(offerDesc);
      socketRef.current?.emit("offer", { offer: offerDesc, roomId });
    } else if (offer) {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answerDesc = await pc.createAnswer();
      await pc.setLocalDescription(answerDesc);
      socketRef.current?.emit("answer", { answer: answerDesc, roomId });
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-200 flex flex-col items-center py-10 px-4">
      <h1 className="text-3xl font-bold text-gray-700 mb-8">
        📷 ‌اشتراک‌گذاری زنده (تصویر بدون صدا)
      </h1>

      <div
        ref={remoteVideosContainerRef}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-center mb-6"
      >
        <div className="flex flex-col items-center">
          <span className="text-sm font-medium text-gray-600 mb-2">شما</span>
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="rounded-xl shadow-lg border-2 border-blue-400 w-72 h-52 object-cover"
          ></video>
        </div>
      </div>

      <p className="text-sm text-gray-500 mt-5 text-center max-w-md">
        تصویر سایر کاربران به‌صورت خودکار هنگام اتصال نمایش داده می‌شود.<br />
        هیچ صوتی میان کاربران تبادل نمی‌شود ✅
      </p>
    </main>
  );
}
