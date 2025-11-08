export function makeWs(onMessage:(m:any)=>void){
  const url = (window.location.hostname === 'localhost') ? `ws://localhost:4000/ws` : `wss://${window.location.host}/ws`;
  const ws = new WebSocket(url);
  ws.onmessage = e=> onMessage(JSON.parse(e.data));
  return ws;
}
