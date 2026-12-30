const $=id=>document.getElementById(id);let busy=false;
document.addEventListener("DOMContentLoaded",async()=>{
 const s=await chrome.runtime.sendMessage({type:"ULTHON_STATUS"}).catch(()=>({}));
 $("mode").textContent=s?.backend?"Gemini ready":"Local mode";
 $("run").addEventListener("click",run);
 $("prompt").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();run();}});
});
function bubble(text,kind="ai"){const d=document.createElement("div");d.className="bubble "+kind;d.textContent=text;$("feed").append(d);$("feed").scrollTop=$("feed").scrollHeight;}
async function run(){const prompt=$("prompt").value.trim();if(!prompt||busy)return;busy=true;$("run").disabled=true;$("run").textContent="Planning…";$("prompt").value="";bubble(prompt,"user");
 try{const r=await chrome.runtime.sendMessage({type:"ULTHON_PLAN_AND_RUN",prompt});if(!r?.ok)throw Error(r?.error||"No response from ULTHON.");bubble(r.summary||"Task processed.");if(r.steps?.length){const box=document.createElement("div");box.className="plan";const title=document.createElement("b");title.textContent="Execution report";box.append(title);for(const s of r.steps){const row=document.createElement("div");row.className="step";const label=document.createElement("b");label.textContent=`${s.index}. ${s.action} — ${s.status}`;const detail=document.createElement("span");detail.textContent=s.detail||"";row.append(label,detail);box.append(row);} $("feed").append(box);}}catch(e){bubble(e.message,"err");}finally{busy=false;$("run").disabled=false;$("run").textContent="Plan task";}}
