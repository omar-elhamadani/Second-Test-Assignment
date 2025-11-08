import React, { useEffect, useState } from 'react';
import { getTrees, login, register, startTree, createNode } from './api';
import { makeWs } from './ws';

export default function App(){
  const [trees, setTrees] = useState<any[]>([]);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  useEffect(()=>{ fetchAll(); const ws = makeWs(handleWs); return ()=> ws && ws.close(); }, []);
  function handleWs(msg:any){
    if(msg.type === 'tree-created') setTrees(t=>[msg.payload,...t]);
    if(msg.type === 'node-created'){
      setTrees(prev=> prev.map(tree=>{
        if(tree.id === msg.payload.tree_id){ return {...tree, nodes: [...tree.nodes, msg.payload]}; }
        return tree;
      }));
    }
  }
  async function fetchAll(){ const data = await getTrees(); setTrees(data); }
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-semibold mb-4">Number Talks</h1>
        <div className="mb-6">
          <Auth setToken={(t:string)=>{ localStorage.setItem('token',t); setToken(t); }} />
        </div>
        <div className="mb-6">
          <StartForm token={token} onCreated={()=>fetchAll()} />
        </div>
        <div>
          <h2 className="text-lg font-medium mb-3">All trees</h2>
          <div className="space-y-4">
            {trees.map(tree=> (
              <div key={tree.id} className="bg-white border border-gray-200 rounded">
                <div className="p-4">
                  <div className="flex items-start">
                    <div className="w-16">
                      <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-gray-100 border rounded-sm flex items-center justify-center text-sm text-gray-600">👤</div>
                        <div className="text-sm mt-2 text-gray-700">User</div>
                      </div>
                    </div>
                    <div className="flex-1 ml-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-sm text-gray-500">{tree.title || ''}</div>
                          <div className="text-sm font-semibold text-gray-800">Start: {tree.start_value}</div>
                        </div>
                        <div className="text-xs text-gray-400">{tree.created_at}</div>
                      </div>
                      <div className="mt-4">
                        <TreeNodes tree={tree} token={token} onAdded={()=>fetchAll()} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Auth({ setToken }:{ setToken:(t:string)=>void }){
  const [u,setU] = useState(''); const [p,setP] = useState('');
  return (
    <div className="flex items-center space-x-3">
      <input className="border p-2 rounded w-40" placeholder="username" value={u} onChange={e=>setU(e.target.value)} />
      <input className="border p-2 rounded w-40" placeholder="password" value={p} onChange={e=>setP(e.target.value)} type="password" />
      <button className="px-3 py-2 bg-indigo-600 text-white rounded" onClick={async ()=>{ const res = await login({username:u,password:p}); if(res.token){ setToken(res.token); } }}>Login</button>
      <button className="px-3 py-2 border rounded" onClick={async ()=>{ await register({username:u,password:p}); alert('registered — please login'); }}>Register</button>
    </div>
  );
}

function StartForm({ token, onCreated }:{ token:string|null, onCreated:()=>void }){
  const [v,setV] = useState(''); const [t,setT] = useState('');
  return (
    <div className="flex items-center space-x-3">
      <input className="border p-2 rounded w-36" placeholder="start value" value={v} onChange={e=>setV(e.target.value)} />
      <input className="border p-2 rounded w-60" placeholder="title (optional)" value={t} onChange={e=>setT(e.target.value)} />
      <button className="px-3 py-2 bg-green-600 text-white rounded" onClick={async ()=>{ if(!token) return alert('login'); const body = { value: Number(v), title: t }; await startTree(token, body); setV(''); setT(''); onCreated(); }}>Start</button>
    </div>
  );
}

function TreeNodes({ tree, token, onAdded }:{ tree:any, token:string|null, onAdded:()=>void }){
  const [parent,setParent] = useState(''); const [op,setOp] = useState('+'); const [operand,setOperand] = useState('');
  return (
    <div>
      <div className="text-sm text-gray-600">Start value: {tree.start_value}</div>
      <div className="mt-3 flex space-x-3 items-center">
        <select value={parent} onChange={e=>setParent(e.target.value)} className="border rounded p-2">
          <option value=''>(apply to root)</option>
          {tree.nodes.map((n:any)=> <option key={n.id} value={n.id}>#{n.id} → {n.result} ({n.op}{n.operand})</option> )}
        </select>
        <select value={op} onChange={e=>setOp(e.target.value)} className="border rounded p-2">
          <option>+</option><option>-</option><option>*</option><option>/</option>
        </select>
        <input placeholder="operand" value={operand} onChange={e=>setOperand(e.target.value)} className="border p-2 rounded w-32" />
        <button className="px-3 py-2 bg-indigo-600 text-white rounded" onClick={async ()=>{ if(!token) return alert('login'); const body:any = { treeId: tree.id, parentNodeId: parent?Number(parent):null, op, operand: Number(operand) }; const r = await createNode(token, body); if(r.error) return alert(r.error); setParent(''); setOperand(''); onAdded(); }}>Add</button>
      </div>
      <div className="mt-4 space-y-3">
        {tree.nodes.map((n:any)=> (
          <div key={n.id} className="flex items-start border border-gray-200 rounded p-3">
            <div className="w-16 flex flex-col items-center">
              <div className="w-12 h-12 bg-gray-100 border rounded-sm flex items-center justify-center text-sm text-gray-600">👤</div>
              <div className="text-sm mt-2 text-gray-700">User</div>
            </div>
            <div className="flex-1 ml-4">
              <div className="flex justify-between">
                <div className="text-xs text-gray-400">{n.created_at}</div>
                <div className="text-sm text-gray-800 font-medium">#{n.id}</div>
              </div>
              <div className="mt-2 text-gray-700">
                {n.op}{' '}{n.operand} → <span className="font-semibold">{n.result}</span>
              </div>
              <div className="mt-3">
                <button className="text-sm text-purple-700 underline">Reply</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
