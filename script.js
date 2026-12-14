(() => {
const config=window.profileConfig||{},$=id=>document.getElementById(id),root=document.documentElement,card=$("profile-card"),audio=$("music"),toggle=$("music-toggle");
const base={name:config.name||"Your Name",username:config.username||"@username",bio:config.bioPhrases||["A little corner of the internet"],avatar:config.avatar||"assets/profile.png",background:"",banner:"",accent:config.accent||"#a78bfa",pageColor:"#101116",cardStyle:"solid",cardWidth:430,cardRadius:22,particles:false,enterScreen:true,songTitle:config.songTitle||"No track selected",music:config.music||"",links:(config.socials||[]).filter(x=>x.url).map(x=>({label:x.label,url:x.url,icon:x.icon})).concat(config.extraLinks||[])};
let active=base,typingTimer=null;
function apply(p){active={...base,...p};root.style.setProperty("--accent",active.accent);root.style.setProperty("--page",active.pageColor);root.style.setProperty("--card-width",(active.cardWidth||430)+"px");root.style.setProperty("--card-radius",(active.cardRadius||22)+"px");card.dataset.style=active.cardStyle||"solid";$("name").textContent=active.name;$("username").textContent=active.username;$("avatar").src=active.avatar||"assets/profile.png";$("avatar").onerror=()=>{$("avatar").src="assets/profile.png"};$("profile-banner").style.backgroundImage=active.banner?'url("'+active.banner.replace(/["\\\\]/g,"")+'")':"none";$("background-image").style.backgroundImage=active.background?'url("'+active.background.replace(/["\\]/g,"")+'")':"none";$("song-title").textContent=active.songTitle||"No track selected";audio.src=active.music||"";toggle.disabled=!active.music;toggle.innerHTML='<i class="fa-solid fa-play"></i>';$("music-state").textContent=active.music?"READY":"—";const socials=$("socials");socials.replaceChildren();(active.links||[]).forEach(item=>{if(!item.url||!/^(https?:|mailto:)/i.test(item.url))return;const a=document.createElement("a");a.className="social-btn";a.href=item.url;a.target="_blank";a.rel="noopener noreferrer";const left=document.createElement("span");left.className="left";const icon=document.createElement("i");if(item.icon==="nebula-bandlab"){icon.className="custom-brand-icon";icon.innerHTML="<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"currentColor\"><path d=\"m19.32 6.076 3.567 6.164A8.835 8.835 0 0 1 24 16.255C24 20.76 20.455 24 15.425 24h-6.85C3.545 24 0 20.76 0 16.255a8.925 8.925 0 0 1 1.102-4.015l3.567-6.164h3.349L3.84 13.342a6.033 6.033 0 0 0-.829 2.869c0 2.869 1.964 4.909 5.651 4.909h6.654c3.709 0 5.662-2.04 5.662-4.909a6.043 6.043 0 0 0-.829-2.869l-4.167-7.266h3.338Zm-8.444 11.509c-1.581 0-2.531-.927-2.531-2.236 0-1.789 1.822-3.349 3.819-3.785L7.473 0h8.182l1.505 2.891h-5.727l3.414 8.345c.295.655.448 1.364.448 2.073 0 2.476-2.455 4.276-4.419 4.276Z\"/></svg>";}else if(item.icon==="nebula-gmail"){icon.className="custom-brand-icon";icon.innerHTML="<svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"m4 7 8 6 8-6M4 17V8m16 9V8\"/></svg>";}else{icon.className=item.icon||"fa-solid fa-link";}const label=document.createElement("span");label.textContent=item.label||"Link";left.append(icon,label);const out=document.createElement("i");out.className="fa-solid fa-arrow-up-right-from-square";a.append(left,out);socials.append(a)});$("typing-text").textContent="";clearTimeout(typingTimer);let pi=0,ci=0,del=false;const phrases=Array.isArray(active.bio)&&active.bio.length?active.bio:[""];function type(){const phrase=String(phrases[pi]||"");$("typing-text").textContent=del?phrase.slice(0,ci--):phrase.slice(0,ci++);if(!del&&ci>phrase.length){del=true;typingTimer=setTimeout(type,1100);return}if(del&&ci<0){del=false;pi=(pi+1)%phrases.length;ci=0}typingTimer=setTimeout(type,del?38:75)}type();$("enter-screen").style.display=active.enterScreen?"grid":"none";if(active.particles&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches)makeParticles();else $("particles").replaceChildren()}
function makeParticles(){const box=$("particles");box.replaceChildren();for(let i=0;i<18;i++){const dot=document.createElement("i");dot.className="particle";dot.style.left=Math.random()*100+"%";dot.style.bottom="-8px";dot.style.animationDuration=(12+Math.random()*16)+"s";dot.style.animationDelay=(-Math.random()*22)+"s";box.append(dot)}}
$("enter-screen").addEventListener("click",()=>$("enter-screen").classList.add("hidden"));toggle.addEventListener("click",async()=>{if(!audio.src)return;if(audio.paused){try{await audio.play();toggle.innerHTML='<i class="fa-solid fa-pause"></i>';$("music-state").textContent="PLAYING"}catch{$("music-state").textContent="UNAVAILABLE"}}else{audio.pause();toggle.innerHTML='<i class="fa-solid fa-play"></i>';$("music-state").textContent="PAUSED"}});audio.addEventListener("ended",()=>{toggle.innerHTML='<i class="fa-solid fa-play"></i>';$("music-state").textContent="READY"});apply(base);
const preview=new URLSearchParams(location.search).has("preview");if(preview){$("studio-link").style.display="none";$("enter-screen").style.display="none";window.addEventListener("message",e=>{if(e.data?.type==="nebula-preview"&&e.data.profile)apply(e.data.profile)});window.parent.postMessage({type:"nebula-preview-ready"},"*")}
async function setupPresence(client){
 const label=$("presence-label"),dot=$("presence-dot");
 if(!label||!dot)return;
 const setStatus=online=>{label.textContent=online?"ONLINE":"OFFLINE";dot.classList.toggle("is-offline",!online);};
 setStatus(false);
 try{
  const {data:{session}}=await client.auth.getSession();
  let ownerId=session?.user?.id||null;
  const channel=client.channel("nebula-owner-presence",{config:{presence:{key:ownerId||"visitor-"+Math.random().toString(36).slice(2)}}});
  channel.on("presence",{event:"sync"},()=>{
   const state=channel.presenceState();
   const online=Object.values(state).flat().some(entry=>entry?.role==="owner");
   setStatus(online);
  });
  channel.subscribe(async status=>{
   if(status==="SUBSCRIBED"&&ownerId){
    const {error:trackError}=await channel.track({role:"owner",user_id:ownerId,online_at:new Date().toISOString()});
    if(trackError)console.warn("Nebula presence tracking unavailable",trackError);
   }
  });
  client.auth.onAuthStateChange(async(_event,nextSession)=>{
   ownerId=nextSession?.user?.id||null;
   if(ownerId){
    const {error:trackError}=await channel.track({role:"owner",user_id:ownerId,online_at:new Date().toISOString()});
    if(trackError)console.warn("Nebula presence tracking unavailable",trackError);
   }else{
    await channel.untrack();
   }
  });
 }catch(err){setStatus(false);console.warn("Nebula live status unavailable",err);}
}
async function loadCloud(){const c=window.NEBULA_SUPABASE,s=window.supabase;if(!c?.url||c.url.includes("YOUR_PROJECT")||!c?.anonKey||c.anonKey.includes("YOUR_")||!s?.createClient)return;try{const client=s.createClient(c.url,c.anonKey);setupPresence(client);const {data,error}=await client.from("nebula_profiles").select("profile").limit(1).maybeSingle();if(!error&&data?.profile)apply(data.profile)}catch(err){console.warn("Nebula cloud profile unavailable",err)}}
if(!preview)loadCloud();
})();