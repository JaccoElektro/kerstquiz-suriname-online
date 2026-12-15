'use strict';
const form=document.getElementById('unlockForm');
const pin=document.getElementById('pin');
const error=document.getElementById('error');
const submit=document.getElementById('submit');
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
form.addEventListener('submit',async e=>{
  e.preventDefault();error.textContent='';submit.disabled=true;const original=submit.innerHTML;submit.textContent='Quiz laden…';
  try{
    if(!crypto.subtle)throw new Error('HTTPS is nodig om de quiz te openen.');
    const response=await fetch('quiz.enc.json',{cache:'no-store'});
    if(!response.ok)throw new Error('De quizbestanden zijn tijdelijk niet beschikbaar.');
    const bundle=await response.json();
    const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin.value),'PBKDF2',false,['deriveKey']);
    const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(bundle.salt),iterations:bundle.iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt']);
    let clear;
    try{clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(bundle.iv)},key,bytes(bundle.ciphertext));}
    catch(e){throw new Error('Onjuiste pincode. Probeer het opnieuw.');}
    const frame=document.getElementById('quizFrame');
    frame.srcdoc=new TextDecoder().decode(clear);
    frame.hidden=false;document.getElementById('gate').hidden=true;pin.value='';
  }catch(e){error.textContent=e.message||'Openen mislukt.';pin.select();}
  finally{submit.disabled=false;submit.innerHTML=original;}
});
