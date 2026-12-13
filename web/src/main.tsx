import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root")!).render(<EngineConnection><App /></EngineConnection>);

function EngineConnection({children}: {children: React.ReactNode}) {
 const [state,setState]=React.useState('idle');
 const [version,setVersion]=React.useState(0);
 const ref=React.useRef<AbortController|null>(null);
 React.useEffect(()=>()=>{ref.current?.abort();ref.current=null},[]);
 async function connect(){
  if(ref.current)return;
  const controller=new AbortController();ref.current=controller;setState('connecting');
  const timeout=setTimeout(()=>controller.abort(),120000);
  try{
   while(!controller.signal.aborted){
    try{
     const r=await fetch((import.meta.env.VITE_API_BASE || 'https://tracelens-api.onrender.com').replace(/\/+$/, '') + '/health',{cache:'no-store',signal:controller.signal});
     if(!r.ok)throw Error('Not ready');
     const j=await r.json();
     if(!['ok','UP','healthy'].includes(j.status)&&j.ok!==true)throw Error('Not ready');
     if(ref.current===controller){setState('ready');setVersion(v=>v+1)}return;
    }catch{if(controller.signal.aborted)break;await new Promise(r=>setTimeout(r,3500))}
   }
   if(ref.current===controller)setState('retry');
  }finally{clearTimeout(timeout);if(ref.current===controller)ref.current=null}
 }
 return <><section aria-label="Analysis engine" style={{margin:'12px auto',maxWidth:1200,padding:'12px 16px',display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap',border:'1px solid #52685c',borderRadius:10,background:'#202a26',color:'#f1f5f3',fontFamily:'system-ui,sans-serif'}}>
 <span role="status" aria-live="polite"><strong>{state==='ready'?'Analysis engine connected':state==='connecting'?'Connecting to analysis engine…':state==='retry'?'Reconnect analysis engine':'Analysis engine'}</strong></span>
 <a href={(import.meta.env.VITE_API_BASE || 'https://tracelens-api.onrender.com').replace(/\/+$/, '') + '/health'} target="_blank" rel="noopener noreferrer" style={{color:'#a4c5af',textDecoration:'underline'}}>Open backend ↗</a>{state!=='ready'&&<button type="button" disabled={state==='connecting'} onClick={connect} style={{border:0,borderRadius:7,padding:'8px 14px',background:'#a4c5af',color:'#17231d',fontWeight:600}}>{state==='connecting'?'Connecting…':state==='retry'?'Retry':'Start backend'}</button>}
 </section><React.Fragment key={version}>{children}</React.Fragment></>;
}
