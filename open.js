{
/* The trip is stored encrypted. The password opens a private key, which is then kept on this phone as a non-exportable key. */
const $=i=>document.getElementById(i),un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),RSA={name:'RSA-OAEP',hash:'SHA-256'};
window.bip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.bip=e});
navigator.serviceWorker?.register('sw.js');navigator.storage?.persist?.();
const db=(mode,f)=>new Promise((ok,no)=>{const o=indexedDB.open('sienna',1);o.onupgradeneeded=()=>o.result.createObjectStore('k');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('k',mode),q=f(t.objectStore('k'));t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error)}});
const get=async(u,k)=>{const r=await fetch(u);if(!r.ok)throw Error('net');return r[k]()};
const show=async key=>{const b=await get('trip.bin','arrayBuffer'),aes=await crypto.subtle.decrypt(RSA,key,b.slice(0,256)),k=await crypto.subtle.importKey('raw',aes,'AES-GCM',false,['decrypt']);
 const html=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(256,268)},k,b.slice(268)));document.open();document.write(html);document.close()};
const unlock=async pass=>{const k=await get('keys.json','json'),base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass.normalize('NFKC').trim().replace(/\s+/g,' ')),'PBKDF2',false,['deriveKey']);
 const w=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:un(k.salt),iterations:k.iter},base,{name:'AES-GCM',length:256},false,['decrypt']);
 let raw;try{raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:un(k.iv)},w,un(k.priv))}catch(e){throw Error('pass')}
 return crypto.subtle.importKey('pkcs8',raw,RSA,false,['decrypt'])};
const ask=t=>{$('f').hidden=false;if(t)$('m').textContent=t};
$('f').onsubmit=async e=>{e.preventDefault();$('b').disabled=true;$('m').textContent='פותח…';try{const key=await unlock($('p').value);try{await db('readwrite',s=>s.put(key,'key'))}catch(x){}await show(key)}catch(x){$('b').disabled=false;$('m').textContent=x.message==='pass'?'הסיסמה לא מתאימה. אפשר לנסות שוב.':'לא הצלחתי להביא את הטיול. בפעם הראשונה צריך אינטרנט.'}};
(async()=>{let key;try{key=await db('readonly',s=>s.get('key'))}catch(e){}if(!key)return ask();try{await show(key)}catch(e){ask(e.name==='OperationError'?'הסיסמה התחלפה. מקלידים את החדשה.':'לא הצלחתי לפתוח. צריך לנסות שוב כשיש אינטרנט.')}})();
}
