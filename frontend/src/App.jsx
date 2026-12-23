import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { Send, SkipForward, Image as ImageIcon, Moon, Sun, Languages, Flag, Ban, X, PhoneOff } from 'lucide-react'
const socket = io('https://twostrangersbd-backend1.onrender.com');
export default function App(){
  const [page,setPage]=useState('home');
  const [dark,setDark]=useState(false);
  const [lang,setLang]=useState('bn');
  const [online,setOnline]=useState(0);
  const [gender,setGender]=useState('any');
  const [want,setWant]=useState('any');
  const [status,setStatus]=useState('');
  const [msgs,setMsgs]=useState([]);
  const [input,setInput]=useState('');
  const [typing,setTyping]=useState(false);
  const [preview,setPreview]=useState(null);
  const [previewFile,setPreviewFile]=useState(null);
  const [uploading,setUploading]=useState(false);
  const [fullImg,setFullImg]=useState(null);
  const scrollRef=useRef(null);
  const fileRef=useRef(null);
  const T = lang==='bn' ? {tag:'Meet New People, Make New Connections!',start:'Start Chat →',next:'Next Stranger',type:'Likho...',online:'Online',gender:'Tomar Gender',want:'Kar sathe chat korba?',male:'Chele',female:'Meye',any:'Jekono',disconnect:'Disconnect',report:'Report',block:'Block',about:'About Us',privacy:'Privacy Policy',terms:'Terms',home:'Home',guide:'Community Guidelines'} : {tag:'Meet New People, Make New Connections!',start:'Start Chat →',next:'Next Stranger',type:'Type...',online:'Online',gender:'Your Gender',want:'Chat with?',male:'Male',female:'Female',any:'Anyone',disconnect:'Disconnect',report:'Report',block:'Block',about:'About Us',privacy:'Privacy Policy',terms:'Terms',home:'Home',guide:'Community Guidelines'};
  useEffect(()=>{
    socket.on('online-count',setOnline);
    socket.on('matched',d=>{setStatus(d.msg); setMsgs(p=>[...p,{type:'sys',text:d.msg}]);});
    socket.on('waiting',d=>setStatus(d.msg));
    socket.on('partner-left',d=>{setStatus(d.msg); setMsgs(p=>[...p,{type:'sys',text:d.msg}]);});
    socket.on('message',m=>setMsgs(p=>[...p,{...m,me:false}]));
    socket.on('typing',()=>setTyping(true));
    socket.on('stop-typing',()=>setTyping(false));
  },[]);
  useEffect(()=>{ scrollRef.current?.scrollTo({top:scrollRef.current.scrollHeight,behavior:'smooth'}); },[msgs,typing]);
  function startChat(){ setPage('chat'); setMsgs([]); socket.emit('join',{gender,want}); }
  function sendMsg(){ if(!input.trim()) return; let m={type:'text',text:input,time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}; socket.emit('message',m); setMsgs(p=>[...p,{...m,me:true}]); setInput(''); socket.emit('stop-typing'); }
  function doNext(){ setMsgs([]); socket.emit('next'); }
  function doDisconnect(){ socket.emit('disconnect-btn'); setMsgs([]); }
  function doReport(){ socket.emit('report'); alert('Reported'); }
  function doBlock(){ socket.emit('disconnect-btn'); alert('Blocked'); }
  function onFile(e){ let f=e.target.files[0]; if(!f) return; if(!['image/jpeg','image/jpg','image/png','image/webp'].includes(f.type)) return alert('Only JPG/PNG/WEBP'); if(f.size>5*1024*1024) return alert('Max 5MB'); setPreviewFile(f); setPreview(URL.createObjectURL(f)); }
  async function sendImage(){ if(!previewFile) return; setUploading(true); let fd=new FormData(); fd.append('image',previewFile); let res=await fetch('https://twostrangersbd-backend1.onrender.com/api/upload',{method:'POST',body:fd}); let data=await res.json(); socket.emit('send-image',data.url); setMsgs(p=>[...p,{type:'image',url:data.url,me:true,time:'now'}]); setPreview(null); setPreviewFile(null); setUploading(false); }
  if(page!=='chat'){
    return (
      <div className={dark?'dark':''}>
      <div className="min-h-screen bg-gradient-to-br from-violet-600 via-purple-600 to-pink-500 text-white">
        <header className="flex justify-between items-center p-4 max-w-6xl mx-auto">
          <div className="text-2xl font-black">Two<span className="text-yellow-300">Strangers</span>BD</div>
          <div className="flex gap-2 items-center">
            <span className="bg-white/20 px-3 py-1.5 rounded-full text-sm font-bold">● {online} {T.online}</span>
            <button onClick={()=>setDark(!dark)} className="bg-white/20 p-2.5 rounded-full">{dark?<Sun size={18}/>:<Moon size={18}/>}</button>
            <button onClick={()=>setLang(lang==='bn'?'en':'bn')} className="bg-white/20 p-2.5 rounded-full">{lang==='bn'?'EN':'BN'}</button>
          </div>
        </header>
                <main className="max-w-6xl mx-auto px-4 pb-10">
          <div className="text-center py-8">
            <div className="text-6xl mb-3">💬</div>
            <h1 className="text-4xl font-black">TwoStrangersBD</h1>
            <p className="text-lg mt-2 opacity-90">{T.tag}</p>
            <div className="bg-white text-slate-900 rounded-3xl p-6 max-w-md mx-auto mt-6 shadow-2xl text-left">
              <label className="font-bold text-sm">{T.gender}</label>
              <div className="flex gap-2 mt-2">{['male','female','any'].map(g=><button key={g} onClick={()=>setGender(g)} className={`flex-1 py-3 rounded-xl font-bold border ${gender===g?'bg-violet-600 text-white':'bg-slate-100'}`}>{T[g]}</button>)}</div>
              <label className="font-bold text-sm mt-4 block">{T.want}</label>
              <div className="flex gap-2 mt-2">{['male','female','any'].map(g=><button key={g} onClick={()=>setWant(g)} className={`flex-1 py-3 rounded-xl font-bold border ${want===g?'bg-pink-500 text-white':'bg-slate-100'}`}>{T[g]}</button>)}</div>
              <button onClick={startChat} className="w-full mt-5 py-4 bg-gradient-to-r from-violet-600 to-pink-500 text-white rounded-2xl font-black text-lg">{T.start}</button>
              <p className="text-xs text-center mt-3 text-slate-500">18+ Only • No registration</p>
            </div>
          </div>
          <footer className="flex flex-wrap gap-4 justify-center text-sm"><button onClick={()=>setPage('about')}>{T.about}</button><button onClick={()=>setPage('privacy')}>{T.privacy}</button><button onClick={()=>setPage('terms')}>{T.terms}</button><button onClick={()=>setPage('guidelines')}>{T.guide}</button><button onClick={()=>setPage('home')}>{T.home}</button></footer>
        </main>
      </div></div>
    )
  }
  return (
    <div className={dark?'dark':''}>
    <div className="h-screen flex flex-col bg-slate-100 dark:bg-slate-900 dark:text-white">
      <header className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800 shadow">
        <button onClick={()=>setPage('home')} className="text-2xl">←</button>
        <div className="w-11 h-11 bg-gradient-to-br from-violet-500 to-pink-500 rounded-full flex items-center justify-center text-xl">👤</div>
        <div className="flex-1"><b className="block">{status || 'Stranger khujchi...'}</b><small className="text-green-500">● {online} {T.online}</small></div>
        <button onClick={()=>setDark(!dark)} className="p-2 bg-slate-100 dark:bg-slate-700 rounded-full">{dark?<Sun size={18}/>:<Moon size={18}/>}</button>
        <button onClick={doReport} className="p-2 bg-red-100 text-red-600 rounded-full"><Flag size={18}/></button>
        <button onClick={doBlock} className="p-2 bg-slate-100 dark:bg-slate-700 rounded-full"><Ban size={18}/></button>
      </header>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {msgs.length===0 && <div className="text-center text-slate-400 mt-20">Stranger khujchi... 2 ta window khule test koro</div>}
        {msgs.map((m,i)=> m.type==='sys' ? <div key={i} className="text-center"><span className="bg-slate-200 dark:bg-slate-700 text-xs px-3 py-1.5 rounded-full">{m.text}</span></div> : <div key={i} className={`flex ${m.me?'justify-end':'justify-start'}`}><div className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${m.me?'bg-blue-500 text-white':'bg-white dark:bg-slate-700 shadow'}`}>{m.type==='image' ? <img src={m.url} onClick={()=>setFullImg(m.url)} className="rounded-xl max-w-[260px]" alt=""/> : <p>{m.text}</p>}<div className="text-[11px] opacity-70 text-right">{m.time}</div></div></div>)}
        {typing && <div className="text-sm text-slate-400">Stranger typing...</div>}
      </div>
      {preview && <div className="p-3 bg-white dark:bg-slate-800 flex items-center gap-3"><img src={preview} className="w-16 h-16 object-cover rounded-xl"/><span className="flex-1 text-sm">Image ready?</span><button onClick={()=>{setPreview(null);setPreviewFile(null)}} className="p-2 bg-slate-200 rounded-full"><X size={16}/></button><button onClick={sendImage} className="bg-violet-600 text-white px-4 py-2 rounded-full font-bold">{uploading?'Uploading...':'Send Image'}</button></div>}
      <div className="p-3 bg-white dark:bg-slate-800 border-t">
        <div className="flex gap-2 items-center max-w-4xl mx-auto">
          <input type="file" ref={fileRef} hidden accept="image/jpeg,image/jpg,image/png,image/webp" onChange={onFile}/>
          <button onClick={()=>fileRef.current.click()} className="p-3 bg-slate-100 dark:bg-slate-700 rounded-full"><ImageIcon size={20}/></button>
          <input value={input} onChange={e=>{setInput(e.target.value); socket.emit('typing'); setTimeout(()=>socket.emit('stop-typing'),1200);}} onKeyDown={e=>e.key==='Enter' && sendMsg()} placeholder={T.type} className="flex-1 bg-slate-100 dark:bg-slate-700 px-4 py-3.5 rounded-full outline-none"/>
          <button onClick={sendMsg} className="p-3.5 bg-blue-500 text-white rounded-full"><Send size={20}/></button>
        </div>
        <div className="flex gap-2 max-w-4xl mx-auto mt-2">
          <button onClick={doNext} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold flex justify-center gap-2"><SkipForward size={18}/> {T.next}</button>
          <button onClick={doDisconnect} className="flex-1 py-3 bg-slate-800 text-white rounded-xl font-bold flex justify-center gap-2"><PhoneOff size={18}/> {T.disconnect}</button>
        </div>
      </div>
      {fullImg && <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4" onClick={()=>setFullImg(null)}><img src={fullImg} className="max-w-full max-h-full rounded-xl"/></div>}
    </div></div>
  )
}
