const express = require('express');
const path = require('path');
const WebSocket = require('ws');

const app = express();
const PORT = process.env.PORT || 8080;

// --- 静的ファイル配信 ---
// この設定で chat.html が https://your-service.onrender.com/chat.html で開ける
app.use(express.static(path.join(__dirname, '/')));

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// --- WebSocket サーバー ---
const wss = new WebSocket.Server({ server });

// 接続ごとに管理
const rooms = {}; // ルームごとに接続ユーザーを管理

wss.on('connection', ws => {
  ws.on('message', msg => {
    try {
      const obj = JSON.parse(msg);
      const room = obj.data.room || "general"; // ルーム名
      if (!rooms[room]) rooms[room] = [];
      if (!rooms[room].includes(ws)) rooms[room].push(ws);

      // ルーム内全員に送信
      rooms[room].forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(msg);
        }
      });
    } catch (e) {
      console.error(e);
    }
  });

  ws.on('close', () => {
    for (const room in rooms) {
      rooms[room] = rooms[room].filter(c => c !== ws);
    }
  });
});


