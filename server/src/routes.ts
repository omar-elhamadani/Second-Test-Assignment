import express from 'express';
import db from './db';
import bcrypt from 'bcrypt';
import { sign, verify } from './auth';
const router = express.Router();
function requireAuth(req:any, res:any, next:any){
  const auth = req.headers.authorization?.split(' ')[1];
  if(!auth) return res.status(401).send({error:'not authenticated'});
  try{ const payload:any = verify(auth as string); req.user = payload; next(); }catch(e){ return res.status(401).send({error:'invalid token'}); }
}
router.post('/auth/register', async (req,res)=>{
  const { username, password } = req.body;
  if(!username || !password) return res.status(400).send({error:'username/password required'});
  const hash = await bcrypt.hash(password, 10);
  try{
    const stmt = db.prepare('INSERT INTO users (username, password_hash) VALUES (?,?)');
    const info = stmt.run(username, hash);
    res.status(201).send({ id: info.lastInsertRowid, username });
  }catch(e){ res.status(400).send({ error: 'username exists' }); }
});
router.post('/auth/login', async (req,res)=>{
  const { username, password } = req.body;
  const row = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if(!row) return res.status(401).send({error:'invalid creds'});
  const ok = await bcrypt.compare(password, row.password_hash);
  if(!ok) return res.status(401).send({error:'invalid creds'});
  const token = sign({ id: row.id, username: row.username });
  res.send({ token });
});
router.get('/trees', (req,res)=>{
  const trees = db.prepare('SELECT * FROM trees ORDER BY created_at DESC').all();
  const nodes = db.prepare('SELECT * FROM nodes ORDER BY created_at ASC').all();
  const map = new Map();
  trees.forEach((t:any)=> map.set(t.id, {...t, nodes: []}));
  nodes.forEach((n:any)=>{ const tree = map.get(n.tree_id); if(!tree) return; tree.nodes.push(n); });
  res.send(Array.from(map.values()));
});
router.post('/start', requireAuth, (req,res)=>{
  const { value, title } = req.body;
  if(typeof value !== 'number') return res.status(400).send({error:'value must be number'});
  const stmt = db.prepare('INSERT INTO trees (title, start_value, created_by) VALUES (?,?,?)');
  const info = stmt.run(title||null, value, req.user.id);
  const tree = db.prepare('SELECT * FROM trees WHERE id = ?').get(info.lastInsertRowid);
  (req.app.get('pub')?.broadcast as any)?.({ type:'tree-created', payload: tree });
  res.status(201).send(tree);
});
function apply(op:string, left:number, right:number){
  if(op === '+') return left + right;
  if(op === '-') return left - right;
  if(op === '*') return left * right;
  if(op === '/') { if(right === 0) throw new Error('division by zero'); return left / right; }
  throw new Error('unknown op');
}
router.post('/nodes', requireAuth, (req,res)=>{
  const { treeId, parentNodeId, op, operand } = req.body;
  const tree = db.prepare('SELECT * FROM trees WHERE id = ?').get(treeId);
  if(!tree) return res.status(400).send({error:'tree not found'});
  let left = tree.start_value;
  if(parentNodeId){
    const parent = db.prepare('SELECT * FROM nodes WHERE id = ? AND tree_id = ?').get(parentNodeId, treeId);
    if(!parent) return res.status(400).send({error:'parent not found'});
    left = parent.result;
  }
  try{
    const result = apply(op, left, operand);
    const stmt = db.prepare('INSERT INTO nodes (tree_id, parent_node_id, op, operand, result, created_by) VALUES (?,?,?,?,?,?)');
    const info = stmt.run(treeId, parentNodeId||null, op, operand, result, req.user.id);
    const node = db.prepare('SELECT * FROM nodes WHERE id = ?').get(info.lastInsertRowid);
    (req.app.get('pub')?.broadcast as any)?.({ type: 'node-created', payload: node });
    res.status(201).send(node);
  }catch(e:any){ res.status(400).send({ error: e.message || 'error' }); }
});
export default router;
