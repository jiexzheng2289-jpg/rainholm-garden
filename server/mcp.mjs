import { TOOLS } from "./agent.mjs";
const VERSION="2025-06-18";
function send(res,status,value){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(value===undefined?undefined:JSON.stringify(value));}
const ok=(id,result)=>({jsonrpc:"2.0",id,result});
const fail=(id,code,message)=>({jsonrpc:"2.0",id,error:{code,message}});
async function dispatch(message,agent){
 if(!message||typeof message!=="object"||Array.isArray(message)||message.jsonrpc!=="2.0"||typeof message.method!=="string")return fail(null,-32600,"Invalid Request");
 const hasId=Object.prototype.hasOwnProperty.call(message,"id");if(!hasId)return null;
 const id=message.id,params=message.params&&typeof message.params==="object"?message.params:{};
 if(message.method==="initialize")return ok(id,{protocolVersion:typeof params.protocolVersion==="string"&&params.protocolVersion?params.protocolVersion:VERSION,capabilities:{tools:{listChanged:false}},serverInfo:{name:"rainholm-garden",version:"1.3.1"},instructions:"Read garden_state or garden_map before acting. Use unique requestId values for mutations."});
 if(message.method==="ping")return ok(id,{});
 if(message.method==="tools/list")return ok(id,{tools:TOOLS});
 if(message.method==="tools/call"){
  if(typeof params.name!=="string"||!params.name)return fail(id,-32602,"Tool name is required.");
  try{const output=await agent.call(params.name,params.arguments||{});return ok(id,{content:[{type:"text",text:JSON.stringify(output)}],isError:output?.ok===false});}
  catch(cause){return ok(id,{content:[{type:"text",text:cause instanceof Error?cause.message:"Tool call failed."}],isError:true});}
 }
 return fail(id,-32601,"Method not found");
}
export async function handleMcp(req,res,agent,body){
 if(req.method!=="POST"){res.writeHead(405,{Allow:"POST","Content-Type":"application/json; charset=utf-8"});res.end(JSON.stringify({error:"Use Streamable HTTP POST; SSE listening is not supported."}));return;}
 if(Array.isArray(body)){if(body.length===0)return send(res,200,fail(null,-32600,"Invalid Request"));const replies=(await Promise.all(body.map(item=>dispatch(item,agent)))).filter(Boolean);return replies.length?send(res,200,replies):send(res,202);}
 const reply=await dispatch(body,agent);return reply?send(res,200,reply):send(res,202);
}
