const express = require("express");
const http = require("http");
const socketIo = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

app.use(express.static("public"));

const chatHistory = [];

io.on("connection", (socket) => {
    console.log("User Connected");

    socket.emit("chatHistory", chatHistory);

    socket.on("chatMessage", (payload) => {
        const messageText = typeof payload === "string" ? payload : payload?.text || "";
        const senderName = typeof payload === "string" ? "Anonymous" : payload?.sender || "Anonymous";

        if (!messageText.trim()) return;

        const message = {
            text: messageText,
            sender: senderName,
            senderId: socket.id,
            time: new Date().toISOString(),
        };

        chatHistory.push(message);
        if (chatHistory.length > 100) {
            chatHistory.shift();
        }

        io.emit("chatMessage", message);
    });

    socket.on("disconnect", () => {
        console.log("User Disconnected");
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});