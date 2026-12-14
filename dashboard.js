import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cfg=window.NEBULA_SUPABASE||{}, configured=cfg.url?.startsWith("https://")&&!cfg.url.includes("YOUR_PROJECT")&&cfg.anonKey&&!cfg.anonKey.includes("YOUR_"), $=id=>document.getElementById(id);
let supabase=null,user=null,profile={},links=[];
const defaults={name:"banan",username:"@wassupbanan",banner:"",bio:["Artist","Composer"],avatar:"",background:"",accent:"#a78bfa",pageColor:"#101116",cardStyle:"solid",cardWidth:430,cardRadius:22,particles:false,enterScreen:true,songTitle:"",music:"",links:[]};
const authPanel=$("auth-panel"),editor=$("editor"),message=$("auth-message"),saveState=$("save-state");
if(configured){supabase=createClient(cfg.url,cfg.anonKey);init();}else{message.textContent="Supabase is not configured yet. Follow SUPABASE_SETUP.md to connect your project.";message.style.color="#fbbf24";}
async function init(){const {data}=await supabase.auth.getSession();if(data.session)await showEditor(data.session.user);supabase.auth.onAuthStateChange((_event,session)=>{if(session)showEditor(session.user);else showAuth();});}
function showAuth(){user=null;authPanel.hidden=false;editor.hidden=true;$("logout").hidden=true;}
async function showEditor(current){user=current;authPanel.hidden=true;editor.hidden=false;$("logout").hidden=false;const {data,error}=await supabase.from("nebula_profiles").select("profile").eq("id",user.id).maybeSingle();if(error){message.textContent=error.message;return;}profile={...defaults,...(data?.profile||{})};links=Array.isArray(profile.links)?profile.links:[];fillForm();renderLinks();renderPreview();}
function setMessage(t){message.textContent=t;}
$("login-form").addEventListener("submit",async e=>{e.preventDefault();if(!supabase)return;setMessage("Signing in…");const {error}=await supabase.auth.signInWithPassword({email:$("email").value,password:$("password").value});setMessage(error?error.message:"");});
$("logout").addEventListener("click",async()=>{await supabase.auth.signOut();});
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".tab-content").forEach(x=>{x.hidden=x.id!=="tab-"+b.dataset.tab;x.classList.toggle("active",!x.hidden);});}));
function fillForm(){const map={name:"name",username:"username",accent:"accent",pageColor:"page-color",cardStyle:"card-style",cardWidth:"card-width",cardRadius:"card-radius",particles:"particles",enterScreen:"enter-screen",songTitle:"song-title",music:"music-url",background:"background-url",banner:"banner-url"};for(const [k,id] of Object.entries(map)){if($(id).type==="checkbox")$(id).checked=!!profile[k];else $(id).value=profile[k]??"";} $("bio").value=(profile.bio||[]).join(", ");$("avatar-thumb").src=profile.avatar||"";$("width-output").textContent=profile.cardWidth+"px";$("radius-output").textContent=profile.cardRadius+"px";}
function readForm(){return {...profile,name:$("name").value.trim(),username:$("username").value.trim(),bio:$("bio").value.split(",").map(x=>x.trim()).filter(Boolean),accent:$("accent").value,pageColor:$("page-color").value,cardStyle:$("card-style").value,cardWidth:+$("card-width").value,cardRadius:+$("card-radius").value,particles:$("particles").checked,enterScreen:$("enter-screen").checked,songTitle:$("song-title").value.trim(),music:$("music-url").value.trim()||profile.music||"",background:$("background-url").value.trim()||profile.background||"",banner:$("banner-url").value.trim()||profile.banner||"",links};}
const ICON_OPTIONS=[["","No icon"],["nebula-bandlab","BandLab"],["nebula-gmail","Gmail"],["fa-brands fa-instagram","Instagram"],["fa-brands fa-discord","Discord"],["fa-brands fa-youtube","YouTube"],["fa-brands fa-tiktok","TikTok"],["fa-brands fa-spotify","Spotify"],["fa-brands fa-github","GitHub"],["fa-brands fa-x-twitter","X"],["fa-brands fa-twitch","Twitch"],["fa-brands fa-steam","Steam"],["fa-brands fa-reddit-alien","Reddit"],["fa-brands fa-linkedin","LinkedIn"],["fa-brands fa-facebook","Facebook"],["fa-brands fa-pinterest","Pinterest"],["fa-brands fa-soundcloud","SoundCloud"],["fa-solid fa-globe","Website"],["fa-solid fa-link","Link"]];
function renderLinks(){const wrap=$("links-list");wrap.replaceChildren();links.forEach((item,i)=>{const row=document.createElement("div");row.className="link-row";const label=document.createElement("input"),url=document.createElement("input"),iconSelect=document.createElement("select"),del=document.createElement("button");label.placeholder="Label";label.value=item.label||"";label.setAttribute("aria-label","Link label");url.placeholder="https://…";url.value=item.url||"";url.setAttribute("aria-label","Link URL");iconSelect.className="link-icon-select";iconSelect.setAttribute("aria-label","Icon for "+(item.label||"link"));ICON_OPTIONS.forEach(([value,name])=>{const option=document.createElement("option");option.value=value;option.textContent=name;iconSelect.append(option)});iconSelect.value=item.icon||"";if(iconSelect.value!==(item.icon||""))iconSelect.value="";iconSelect.addEventListener("change",()=>{links[i].icon=iconSelect.value;renderPreview()});del.className="remove-link";del.type="button";del.textContent="×";del.setAttribute("aria-label","Remove link");label.addEventListener("input",()=>{links[i].label=label.value;iconSelect.setAttribute("aria-label","Icon for "+(label.value||"link"));renderPreview();});url.addEventListener("input",()=>{links[i].url=url.value;renderPreview();});del.addEventListener("click",()=>{links.splice(i,1);renderLinks();renderPreview();});row.append(label,url,iconSelect,del);wrap.append(row);});}
$("add-link").addEventListener("click",()=>{links.push({label:"New link",url:"https://"});renderLinks();renderPreview();});
for(const id of ["name","username","bio","accent","page-color","card-style","card-width","card-radius","particles","enter-screen","song-title","music-url","background-url","banner-url"]){$(id).addEventListener("input",()=>{if(id==="card-width")$("width-output").textContent=$("card-width").value+"px";if(id==="card-radius")$("radius-output").textContent=$("card-radius").value+"px";renderPreview();});}
async function upload(file,kind){if(!file||!user)return null;if(file.size>50*1024*1024)throw Error("Files must be smaller than 50 MB.");if(!/^(image\/(jpeg|png|webp|gif)|audio\/(mpeg|mp4|ogg|wav))$/.test(file.type))throw Error("Unsupported file type.");const safe=file.name.replace(/[^a-z0-9._-]/gi,"-"),path=user.id+"/"+kind+"-"+Date.now()+"-"+safe,{error}=await supabase.storage.from("nebula-assets").upload(path,file,{upsert:false,contentType:file.type});if(error)throw error;return supabase.storage.from("nebula-assets").getPublicUrl(path).data.publicUrl;}
$("avatar-file").addEventListener("change",async e=>{try{const url=await upload(e.target.files[0],"avatar");if(url){profile.avatar=url;$("avatar-thumb").src=url;renderPreview();}}catch(err){alert(err.message);}});

// GIPHY background picker. The API key is stored only in this browser's Studio.
const giphyKey=$("giphy-key"),giphyQuery=$("giphy-query"),giphyResults=$("giphy-results"),giphyMessage=$("giphy-message"),giphyButton=$("giphy-search");
giphyKey.value=localStorage.getItem("nebula_giphy_api_key")||"";
giphyKey.addEventListener("change",()=>{localStorage.setItem("nebula_giphy_api_key",giphyKey.value.trim());giphyMessage.textContent=giphyKey.value.trim()?"API key saved in this browser. Search for a GIF.":"Add your GIPHY API key to start searching.";});
async function searchGiphy(){
 const key=giphyKey.value.trim(),query=giphyQuery.value.trim();
 if(!key){giphyMessage.textContent="Add your GIPHY API key first.";giphyKey.focus();return;}
 if(!query){giphyMessage.textContent="Type something to search for.";giphyQuery.focus();return;}
 giphyButton.disabled=true;giphyMessage.textContent="Searching GIPHY…";giphyResults.replaceChildren();
 try{
  const params=new URLSearchParams({api_key:key,q:query,limit:"12",rating:"g",lang:"en"});
  const response=await fetch("https://api.giphy.com/v1/gifs/search?"+params.toString());
  const payload=await response.json();
  if(!response.ok)throw new Error(payload?.meta?.msg||"GIPHY request failed. Check your API key.");
  if(!payload.data?.length){giphyMessage.textContent="No GIFs found. Try another search.";return;}
  giphyMessage.textContent="Choose a GIF to use it as your background.";
  payload.data.forEach(gif=>{
   const imageUrl=gif.images?.fixed_width_small?.url||gif.images?.preview_gif?.url;
   const originalUrl=gif.images?.original?.url;
   if(!imageUrl||!originalUrl)return;
   const button=document.createElement("button");button.type="button";button.className="giphy-result";button.title=gif.title||"Use this GIF";
   const image=document.createElement("img");image.src=imageUrl;image.alt=gif.title||"GIPHY result";image.loading="lazy";
   button.append(image);button.addEventListener("click",()=>{profile.banner=originalUrl;$("banner-url").value=originalUrl;renderPreview();giphyMessage.textContent="Banner GIF selected. Save changes to publish it.";});
   giphyResults.append(button);
  });
 }catch(err){giphyMessage.textContent=err.message||"Could not load GIFs. Please try again.";}
 finally{giphyButton.disabled=false;}
}
giphyButton.addEventListener("click",searchGiphy);
giphyQuery.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();searchGiphy();}});
$("background-file").addEventListener("change",async e=>{try{const url=await upload(e.target.files[0],"background");if(url){profile.background=url;$("background-url").value=url;renderPreview();}}catch(err){alert(err.message);}});
$("banner-file").addEventListener("change",async e=>{try{const url=await upload(e.target.files[0],"banner");if(url){profile.banner=url;$("banner-url").value=url;renderPreview();}}catch(err){alert(err.message);}});
$("music-file").addEventListener("change",async e=>{try{const url=await upload(e.target.files[0],"audio");if(url){profile.music=url;$("music-url").value=url;renderPreview();}}catch(err){alert(err.message);}});
$("remove-avatar").addEventListener("click",()=>{profile.avatar="";$("avatar-thumb").removeAttribute("src");renderPreview();});
function renderPreview(){profile={...readForm(),avatar:profile.avatar||"",background:$("background-url").value.trim()||profile.background||"",banner:$("banner-url").value.trim()||profile.banner||"",music:$("music-url").value.trim()||profile.music||""};$("preview").contentWindow?.postMessage({type:"nebula-preview",profile},"*");}
$("save").addEventListener("click",async()=>{if(!user||!supabase)return;const button=$("save");button.disabled=true;saveState.textContent="Saving…";try{const next={...readForm(),avatar:profile.avatar||"",background:$("background-url").value.trim()||profile.background||"",banner:$("banner-url").value.trim()||profile.banner||"",music:$("music-url").value.trim()||profile.music||""};const {error}=await supabase.from("nebula_profiles").upsert({id:user.id,profile:next,updated_at:new Date().toISOString()});if(error)throw error;profile=next;saveState.textContent="Saved to cloud ✓";}catch(err){saveState.textContent="Save failed";alert("Could not save your changes: "+(err?.message||"Unknown error"));}finally{button.disabled=false;}});
$("reset").addEventListener("click",()=>{profile={...defaults,links:[]};links=[];fillForm();renderLinks();renderPreview();saveState.textContent="Draft reset — save to publish";});
window.addEventListener("message",e=>{if(e.data?.type==="nebula-preview-ready")renderPreview();});
