const API_ROOT = process.env.REACT_APP_API_ROOT || 'http://localhost:4000';
export async function getTrees(){ return fetch(`${API_ROOT}/trees`).then(r=>r.json()); }
export async function register(u){ return fetch(`${API_ROOT}/auth/register`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(u)}).then(r=>r.json()); }
export async function login(u){ return fetch(`${API_ROOT}/auth/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(u)}).then(r=>r.json()); }
export async function startTree(token, body){ return fetch(`${API_ROOT}/start`,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify(body)}).then(r=>r.json()); }
export async function createNode(token, body){ return fetch(`${API_ROOT}/nodes`,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify(body)}).then(r=>r.json()); }
