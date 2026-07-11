const socket = io();
const form = document.getElementById("chat-form");
const nameInput = document.getElementById("name-input");
const messageInput = document.getElementById("message-input");
const messagesList = document.getElementById("messages");
const status = document.getElementById("status");

const savedName = localStorage.getItem("chat-username") || "";
if (savedName) {
  nameInput.value = savedName;
}

function appendMessage(message, isOwn = false) {
  const item = document.createElement("li");
  item.className = `message${isOwn ? " own" : ""}`;

  const meta = document.createElement("div");
  meta.className = "message-meta";

  const sender = document.createElement("strong");
  sender.textContent = isOwn ? "You" : message.sender || "Anonymous";

  const time = document.createElement("span");
  time.textContent = new Date(message.time).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

  meta.appendChild(sender);
  meta.appendChild(time);

  const text = document.createElement("div");
  text.className = "message-text";
  text.textContent = message.text;

  item.appendChild(meta);
  item.appendChild(text);
  messagesList.appendChild(item);
  messagesList.scrollTop = messagesList.scrollHeight;
}

socket.on("connect", () => {
  status.textContent = `Connected (${socket.id.slice(0, 6)})`;
});

socket.on("disconnect", () => {
  status.textContent = "Disconnected";
});

socket.on("connect_error", () => {
  status.textContent = "Connection failed";
});

socket.on("chatHistory", (history) => {
  messagesList.innerHTML = "";
  history.forEach((message) => {
    appendMessage(message, message.senderId === socket.id);
  });
});

socket.on("chatMessage", (message) => {
  appendMessage(message, message.senderId === socket.id);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim() || "Anonymous";
  const text = messageInput.value.trim();
  if (!text) return;

  localStorage.setItem("chat-username", name);
  socket.emit("chatMessage", { text, sender: name });
  messageInput.value = "";
});
