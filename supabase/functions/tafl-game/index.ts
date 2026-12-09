import {familyEngine} from './engine.js';
const url=Deno.env.get('SUPABASE_URL')!;
const anon=Deno.env.get('SUPABASE_ANON_KEY')!;
const secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json'};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:cors});
async function rpc(name:string,body:unknown,key:string,token:string){
 const r=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!r.ok)throw Error('RPC failed');return await r.json();
}
Deno.serve(async(req:Request)=>{
 if(req.method==='OPTIONS')return new Response(null,{headers:cors});
 if(req.method!=='POST')return reply({error:'INVALID_ACTION'},405);
 try{
  const token=(req.headers.get('Authorization')||'').replace(/^Bearer /i,'');
  if(!token)return reply({error:'AUTH_REQUIRED'},401);
  const userRes=await fetch(url+'/auth/v1/user',{headers:{apikey:anon,Authorization:'Bearer '+token}});
  if(!userRes.ok)return reply({error:'AUTH_REQUIRED'},401);
  const user=await userRes.json();if(!user.id)return reply({error:'AUTH_REQUIRED'},401);
  const payload=await req.json();
  if(!['move','resign'].includes(payload.action)||typeof payload.room_id!=='string'||!Number.isInteger(payload.ply))return reply({error:'INVALID_ACTION'});
  const room=await rpc('tafl_room_action',{action:'current',payload:{room_id:payload.room_id}},anon,token);
  if(!room||room.id!==payload.room_id||room.status!=='paired')return reply({error:'ROOM_UNAVAILABLE'});
  if(room.winner||room.moves.length!==payload.ply)return reply({error:'STALE_GAME'});
  const side=room.is_host?room.host_side:3-room.host_side;
  const resign=payload.action==='resign';
  let winner=0,why='',path=null;
  if(!resign){
   const e=familyEngine(room.family,room.board_size,2);let state=e.start();
   for(const m of room.moves)state=e.record(state,m);
   if(state.win||state.turn!==side)return reply({error:'ILLEGAL_MOVE'});
   path=payload.path;if(!Array.isArray(path)||path.length<2||path.length>e.L||path.some((x:unknown)=>!Number.isInteger(x)||Number(x)<0||Number(x)>=e.L))return reply({error:'ILLEGAL_MOVE'});
   try{state=e.record(state,path);winner=state.win;why=state.why||''}catch{return reply({error:'ILLEGAL_MOVE'})}
  }
  const result=await rpc('tafl_game_commit',{viewer:user.id,room_id:room.id,expected_ply:payload.ply,move_path:path,new_winner:winner,new_reason:why,resign},secret,secret);
  return reply(result);
 }catch(err){console.error('tafl game request failed',err instanceof Error?err.message:'unknown');return reply({error:'NETWORK'},500)}
});
