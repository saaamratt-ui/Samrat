const API="http://localhost:4317";
chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(m?.type==="ULTHON_STATUS"){fetch(API+"/health").then(r=>r.json()).then(x=>reply({backend:!!x.ok})).catch(()=>reply({backend:false}));return true;}
 if(m?.type==="ULTHON_PLAN_AND_RUN"){planAndRun(m.prompt).then(reply).catch(e=>reply({ok:false,error:e.message}));return true;}
});
async function planAndRun(prompt){
 const p=await fetch(API+"/plan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})});
 const data=await p.json();if(!p.ok)throw Error(data.error||"Planner request failed.");
 if(!Array.isArray(data.actions))throw Error("Planner returned an invalid action plan.");
 const steps=[];
 for(let i=0;i<data.actions.length;i++){
  const a=data.actions[i];let result;
  try{result=await runAction(a);}catch(e){result={ok:false,detail:e.message};}
  steps.push({index:i+1,action:a.type,status:result.ok?"completed":"failed",detail:result.detail||""});
  if(!result.ok)break;
 }
 return {ok:true,summary:data.summary||"Plan finished. See execution report.",steps};
}
async function runAction(a){
 if(a.type==="open_url"){
  const url=validateUrl(a.url);const tab=await chrome.tabs.create({url,active:a.active!==false});return {ok:true,detail:`Opened ${url} (tab ${tab.id}).`};
 }
 if(a.type==="search"){
  const provider=String(a.provider||"google").toLowerCase(),q=encodeURIComponent(String(a.query||"").trim());if(!q)throw Error("Search query is empty.");
  const urls={google:`https://www.google.com/search?q=${q}`,youtube:`https://www.youtube.com/results?search_query=${q}`,pinterest:`https://www.pinterest.com/search/pins/?q=${q}`,instagram:`https://www.instagram.com/explore/search/keyword/?q=${q}`};
  if(!urls[provider])throw Error("Unsupported search provider: "+provider);
  await chrome.tabs.create({url:urls[provider],active:a.active!==false});return {ok:true,detail:`Searched ${provider} for “${a.query}”.`};
 }
 if(a.type==="close_tab"){
  const tabs=await chrome.tabs.query({currentWindow:true});let target;
  if(a.tab_id)target=tabs.find(t=>t.id===a.tab_id);
  else if(a.domain){const d=String(a.domain).toLowerCase();target=tabs.find(t=>{try{const h=new URL(t.url).hostname;return h===d||h.endsWith("."+d)}catch{return false}});}
  else {const [active]=await chrome.tabs.query({active:true,currentWindow:true});target=active;}
  if(!target?.id)throw Error("No matching tab found.");await chrome.tabs.remove(target.id);return {ok:true,detail:`Closed tab ${target.id}.`};
 }
 if(a.type==="wait_for_user"){return {ok:true,detail:"Paused for user input: "+String(a.prompt||"").slice(0,200)};}
 throw Error("Action not supported: "+a.type);
}
function validateUrl(raw){const u=new URL(String(raw||""));if(!["http:","https:"].includes(u.protocol))throw Error("Only HTTP and HTTPS URLs are allowed.");return u.href;}
