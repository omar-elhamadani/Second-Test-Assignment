import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import routes from './routes';
import http from 'http';
import WebSocket, { WebSocketServer } from 'ws';
const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(routes);
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const pub = {
  clients: new Set<WebSocket>(),
  broadcast(msg:any){
    const s = JSON.stringify(msg);
    this.clients.forEach(c=>{ if(c.readyState === WebSocket.OPEN) c.send(s); });
  }
};
app.set('pub', pub);
wss.on('connection', (ws)=>{ pub.clients.add(ws); ws.on('close', ()=> pub.clients.delete(ws)); ws.send(JSON.stringify({ type:'hello', payload: 'connected' })); });
const PORT = Number(process.env.PORT||4000);
server.listen(PORT, ()=> console.log('Server listening on', PORT));
