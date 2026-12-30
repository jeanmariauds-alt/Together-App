import WebSocket from 'ws'
const B='http://127.0.0.1:8787'
const anon = async () => (await (await fetch(B+'/auth/v1/signup',{method:'POST',headers:{'content-type':'application/json'},body:'{}'})).json()).access_token
const rpc = async (t,fn,args) => (await (await fetch(`${B}/rest/v1/rpc/${fn}`,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+t},body:JSON.stringify(args)})).json())
const a = await anon(), b = await anon()
const room = (await rpc(a,'create_room',{p_name:'A',p_tz:'UTC'})).room_id
const code = (await (await fetch(`${B}/rest/v1/rooms?select=code&id=eq.${room}`,{headers:{authorization:'Bearer '+a}})).json())[0].code
await rpc(b,'join_room',{p_code:code,p_name:'B',p_tz:'UTC'})
const topic = 'realtime:room:'+room
const open = (t,key) => new Promise((ok)=>{ const ws=new WebSocket(`ws://127.0.0.1:8787/realtime/v1/websocket?apikey=x&vsn=2.0.0`)
  ws.on('open',()=>ws.send(JSON.stringify([key,key,topic,'phx_join',{config:{broadcast:{self:false},presence:{key},postgres_changes:[],private:true},access_token:t}])))
  ws.on('message',(m)=>{ const d=JSON.parse(m.toString()); if(d[3]==='phx_reply'&&d[1]===key) ok(ws); else console.log(key,'<-',d[3],JSON.stringify(d[4]).slice(0,100)) }) })
const w1 = await open(a,'1'), w2 = await open(b,'2')
await new Promise(r=>setTimeout(r,300))
w1.send(JSON.stringify(['1','9',topic,'broadcast',{type:'broadcast',event:'draw',payload:{segs:[1,2,3]}}]))
await new Promise(r=>setTimeout(r,800))
process.exit(0)
