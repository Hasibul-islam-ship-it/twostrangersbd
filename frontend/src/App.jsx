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
           
