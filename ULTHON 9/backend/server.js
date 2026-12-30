import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import {GoogleGenAI} from "@google/genai";
dotenv.config();
const app=express();app.use(cors());app.use(express.json({limit:"64kb"}));
const port=Number(process.env.PORT||4317);
const model=process.env.GEMINI_MODEL||"gemini-2.5-flash";
const ai=process.env.GEMINI_API_KEY?new GoogleGenAI({apiKey:process.env.GEMINI_API_KEY}):null;
app.get("/health",(_req,res)=>res.json({ok:true,geminiConfigured:!!ai,model:ai?model:null}));
app.post("/plan",async(req,res)=>{
 const prompt=typeof req.body?.prompt==="string"?req.body.prompt.trim():"";
 if(!prompt)return res.status(400).json({error:"Prompt is required."});
 if(!ai)return res.status(503).json({error:"Gemini is not configured. Add GEMINI_API_KEY to backend/.env; keep the key private."});
 const system=`You are ULTHON, a cautious browser task planner. Convert the user's instruction into a short sequence of supported browser actions. Return ONLY JSON with shape {"summary":"...","actions":[...]}. Allowed actions: {"type":"open_url","url":"https://...","active":true}, {"type":"search","provider":"google|youtube|pinterest|instagram","query":"...","active":true}, {"type":"close_tab","domain":"example.com"}, {"type":"wait_for_user","prompt":"..."}. Do not claim to send messages, read private messages, access accounts, or connect apps. For WhatsApp/Instagram messages, use wait_for_user and explain the user must select recipient and send manually. For IF/THEN tasks involving private replies, pause with wait_for_user; never pretend you can observe a reply. Maximum 8 actions. Never use localhost, file:, chrome:, javascript:, data: or other non-http(s) URLs.`;
 try{
  const out=await ai.models.generateContent({model,contents:prompt,config:{systemInstruction:system,responseMimeType:"application/json",temperature:0.15}});
  const obj=JSON.parse(out.text||"{}");
  if(!Array.isArray(obj.actions)||obj.actions.length>8)throw Error("Model returned invalid action list.");
  for(const a of obj.actions){if(!["open_url","search","close_tab","wait_for_user"].includes(a.type))throw Error("Unsupported action in model plan.");}
  res.json({summary:String(obj.summary||"Plan created."),actions:obj.actions});
 }catch(e){res.status(502).json({error:"Gemini planning failed: "+e.message});}
});
app.listen(port,()=>console.log(`[ULTHON V4] Backend listening on http://localhost:${port}`));
