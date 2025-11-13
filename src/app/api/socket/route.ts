// app/api/socket/route.ts
import { Server } from "socket.io"
import { NextRequest, NextResponse } from "next/server"

const ioHandler: any = (req: NextRequest) => {
  if (!(global as any).io) {
    const io = new Server(3001, {
      cors: { origin: "*" },
    });

    io.on("connection", socket => {
      console.log("User connected:", socket.id);

      socket.on("offer", data => socket.broadcast.emit("offer", data));
      socket.on("answer", data => socket.broadcast.emit("answer", data));
      socket.on("candidate", data => socket.broadcast.emit("candidate", data));
      socket.on("disconnect", () => console.log("User disconnected:", socket.id));
    });

    (global as any).io = io;
  }

  return NextResponse.json({ ok: true });
};

export { ioHandler as GET, ioHandler as POST };