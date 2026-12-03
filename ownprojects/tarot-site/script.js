const D=[
[0,"The Fool","✧",200,"New beginnings, innocence, leap of faith","Recklessness, hesitation, naïveté","A traveller steps toward a cliff edge with a white rose and a small dog. It is the start of the journey: trust, spontaneity and risk."],
[1,"The Magician","∞",30,"Willpower, skill, manifestation","Manipulation, untapped talent","One hand points to heaven, one to earth, with all four suits on the table. You hold every tool you need."],
[2,"The High Priestess","☽",250,"Intuition, mystery, inner knowing","Secrets, ignoring your gut","She sits between two pillars before a veil. Wisdom here comes from silence and dreams, not logic."],
[3,"The Empress","♀",120,"Abundance, nurturing, creativity","Dependence, creative block","Crowned with stars among ripe wheat, she is fertility, comfort, sensuality and growth."],
[4,"The Emperor","♂",5,"Structure, authority, stability","Rigidity, domination","A stern ruler on a stone throne. He represents order, boundaries and disciplined leadership."],
[5,"The Hierophant","☩",35,"Tradition, guidance, belonging","Rebellion, breaking convention","A spiritual teacher blesses two followers. Learn from established wisdom and shared values."],
[6,"The Lovers","♡",330,"Love, harmony, meaningful choice","Imbalance, misaligned values","Two figures stand beneath an angel. Beyond romance, it asks you to choose in line with your heart."],
[7,"The Chariot","♞",205,"Determination, victory, control","Lack of direction, aggression","A charioteer drives two sphinxes of opposing colours. Willpower unites opposing forces."],
[8,"Strength","♌",40,"Courage, patience, compassion","Self-doubt, raw emotion","A woman gently closes a lion’s jaws. True power is soft, calm and kind."],
[9,"The Hermit","✶",230,"Solitude, soul-searching, wisdom","Isolation, withdrawal","A cloaked figure holds a lantern on a snowy peak. Step back and seek your own light."],
[10,"Wheel of Fortune","☸",270,"Cycles, luck, turning point","Bad luck, resisting change","A great wheel turns beneath sphinx and serpent. Fortune rises and falls — change is coming."],
[11,"Justice","⚖",195,"Fairness, truth, cause and effect","Dishonesty, unfairness","Scales and a raised sword. Actions bring consequences; honesty shapes the outcome."],
[12,"The Hanged Man","▽",175,"Surrender, new perspective, pause","Stalling, needless sacrifice","He hangs calmly by one foot, a halo around his head. Release control and see differently."],
[13,"Death","♱",0,"Endings, transformation, release","Resistance to change, stagnation","Rarely literal: a chapter closes so another can open. A sunrise glows behind the rider."],
[14,"Temperance","♒",190,"Balance, moderation, patience","Excess, imbalance","An angel pours water between two cups. Blend opposites and find the middle way."],
[15,"The Devil","⛧",350,"Attachment, temptation, shadow self","Freedom, breaking chains","Two figures wear loose chains before a horned figure. The bonds are chosen — and can be removed."],
[16,"The Tower","♜",15,"Sudden upheaval, revelation","Fear of change, delayed disaster","Lightning strikes a tower and figures fall. False structures crumble so truth can stand."],
[17,"The Star","★",215,"Hope, healing, renewal","Discouragement, lost faith","A woman pours water beneath a great star. After the storm comes calm and inspiration."],
[18,"The Moon","☾",260,"Illusion, intuition, the unconscious","Clarity returning, release of fear","A dog and wolf howl at the moon over a winding path. Not everything is as it appears."],
[19,"The Sun","☼",45,"Joy, success, vitality","Temporary gloom, over-optimism","A child rides a white horse beneath a blazing sun. Clarity, warmth and celebration."],
[20,"Judgement","♪",20,"Reckoning, awakening, calling","Self-doubt, ignoring the call","An angel’s trumpet raises figures from their graves. Rise to your higher purpose."],
[21,"The World","◎",150,"Completion, wholeness, achievement","Unfinished business, shortcuts","A dancer within a laurel wreath. A cycle completes — celebrate before beginning anew."]];
const R=["0","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX","XXI"];
const TOP=["Love","Career","Money","Self-growth","Family","Health & wellbeing","General guidance"];
const MOOD=["Hopeful","Anxious","Confused","Sad","Curious","Calm"];
const TONE=["Gentle & warm","Honest & direct","Mystical & poetic"];
const SP={"Single card":["Your message"],"Past · Present · Future":["Past","Present","Future"],"Situation · Challenge · Advice":["The situation","The challenge","The advice"],"Five-card cross":["Heart of the matter","What crosses you","Your foundation","Coming soon","Likely outcome"]};
const $=id=>document.getElementById(id),st={topic:"General guidance",mood:"Curious",tone:"Gentle & warm",spread:"Past · Present · Future"};
function chips(id,list,key){const e=$(id);list.forEach(t=>{const b=document.createElement("button");b.type="button";b.className="chip"+(st[key]===t?" on":"");b.textContent=t;b.onclick=()=>{st[key]=t;[...e.children].forEach(c=>c.classList.toggle("on",c===b))};e.appendChild(b)})}
chips("topic",TOP,"topic");chips("mood",MOOD,"mood");chips("tone",TONE,"tone");chips("spread",Object.keys(SP),"spread");

function art(c){const h=c[3],id="g"+c[0];let r="";for(let i=0;i<24;i++){const a=i*15*Math.PI/180;r+=`<line x1="100" y1="150" x2="${100+Math.cos(a)*150}" y2="${150+Math.sin(a)*150}" stroke="hsl(${h},70%,75%)" stroke-opacity=".13" stroke-width="3"/>`}
let s="";for(let i=0;i<26;i++){const x=(i*73+c[0]*31)%180+10,y=(i*47+c[0]*17)%300+20;s+=`<circle cx="${x}" cy="${y}" r="${(i%3)*.5+.6}" fill="#fff" opacity=".6"/>`}
return `<svg viewBox="0 0 200 340" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h},60%,22%)"/><stop offset=".6" stop-color="hsl(${h},55%,12%)"/><stop offset="1" stop-color="hsl(${(h+40)%360},55%,8%)"/></linearGradient><radialGradient id="${id}s"><stop offset="0" stop-color="hsl(${h},90%,70%)" stop-opacity=".9"/><stop offset="1" stop-color="hsl(${h},90%,50%)" stop-opacity="0"/></radialGradient></defs>
<rect width="200" height="340" fill="url(#${id})"/><rect x="7" y="7" width="186" height="326" rx="8" fill="none" stroke="#e4c473" stroke-width="2"/><rect x="13" y="13" width="174" height="314" rx="5" fill="none" stroke="#e4c473" stroke-opacity=".45"/>${s}${r}
<circle cx="100" cy="150" r="78" fill="url(#${id}s)"/><circle cx="100" cy="150" r="62" fill="none" stroke="#e4c473" stroke-width="1.5"/><circle cx="100" cy="150" r="52" fill="hsl(${h},50%,10%)" stroke="#e4c473" stroke-opacity=".6"/>
<text x="100" y="172" text-anchor="middle" font-size="62" fill="#f6dd9a" font-family="Georgia,'Segoe UI Symbol',serif">${c[2]}</text>
<text x="100" y="40" text-anchor="middle" font-size="17" fill="#e4c473" font-family="Cinzel,Georgia,serif" letter-spacing="3">${R[c[0]]}</text>
<path d="M30 250 Q100 215 170 250" fill="none" stroke="#e4c473" stroke-opacity=".5"/>
<text x="100" y="292" text-anchor="middle" font-size="${c[1].length>14?13:15}" fill="#f6dd9a" font-family="Cinzel,Georgia,serif" letter-spacing="1.5">${c[1].toUpperCase()}</text>
<text x="100" y="313" text-anchor="middle" font-size="10" fill="#e4c473" opacity=".7">✦ ✦ ✦</text></svg>`}

let deck=[],picked=[],spread=[],ctx="",hist=[],busy=false;
$("go").onclick=()=>{if(!$("q").value.trim()){$("q").focus();$("q").style.borderColor="#ff9db8";return}
spread=SP[st.spread];deck=D.map(c=>({c,rev:Math.random()<.3})).sort(()=>Math.random()-.5);picked=[];
$("s1").classList.add("hide");$("s2").classList.remove("hide");$("pickinfo").textContent=`Hold your question in mind and choose ${spread.length} card${spread.length>1?"s":""}. (0 chosen)`;
const d=$("deck");d.innerHTML="";deck.forEach((x,i)=>{const b=document.createElement("div");b.className="back";b.onclick=()=>{const k=picked.indexOf(i);if(k>=0){picked.splice(k,1);b.classList.remove("sel")}else if(picked.length<spread.length){picked.push(i);b.classList.add("sel")}
$("pickinfo").textContent=`Hold your question in mind and choose ${spread.length} card${spread.length>1?"s":""}. (${picked.length} chosen)`;$("reveal").disabled=picked.length!==spread.length};d.appendChild(b)});$("reveal").disabled=true;scrollTo({top:0,behavior:"smooth"})};

$("reveal").onclick=()=>{$("s2").classList.add("hide");$("s3").classList.remove("hide");scrollTo({top:0});
const box=$("cards");box.innerHTML="";const hand=picked.map(i=>deck[i]);
hand.forEach((x,i)=>{const t=document.createElement("div");t.className="tc";
t.innerHTML=`<div class="pos"></div><div class="flip${x.rev?" rev":""}"><div class="bk">✦</div><div class="fr">${art(x.c)}</div></div><div class="info hide"><h3></h3><div class="ori"></div><div class="kw"></div><div class="det"></div></div>`;
t.querySelector(".pos").textContent=spread[i];const f=t.querySelector(".flip"),inf=t.querySelector(".info");
const show=()=>{f.classList.add("up");inf.classList.remove("hide");inf.querySelector("h3").textContent=x.c[1];const o=inf.querySelector(".ori");o.textContent=x.rev?"REVERSED":"UPRIGHT";o.style.color=x.rev?"var(--rose)":"var(--gold)";inf.querySelector(".kw").textContent=x.rev?x.c[5]:x.c[4];inf.querySelector(".det").textContent=x.c[6]};
f.onclick=show;t._show=show;box.appendChild(t)});
$("flipall").onclick=()=>[...box.children].forEach((t,i)=>setTimeout(t._show,i*350));
$("rtitle").textContent=(($("name").value.trim()||"Your")+(($("name").value.trim())?"’s ":" ")+st.spread);
ctx=`QUERENT PROFILE\nName: ${$("name").value.trim()||"not given"}\nAge range: ${$("age").value||"not given"}\nQuestion: ${$("q").value.trim()}\nArea of life: ${st.topic}\nSituation: ${$("sit").value.trim()||"not given"}\nCurrent mood: ${st.mood}\nDesired tone: ${st.tone}\nSpread: ${st.spread}\nCARDS DRAWN\n`+hand.map((x,i)=>`${i+1}. ${spread[i]}: ${x.c[1]} (${x.rev?"reversed":"upright"}) — keywords: ${x.rev?x.c[5]:x.c[4]}`).join("\n");
hist=[];$("chat").innerHTML="";$("read").textContent="The reader is studying your cards…";$("rerr").textContent="";
ask("Please give me my full reading now.",true)};

const SYS=`You are a warm, insightful tarot reader on a tarot website. Use the querent profile and cards below. Write in the requested tone, address the person by name if given, and interpret each card in its position (and whether it is upright or reversed), then weave the cards together and answer their actual question. Be specific, practical and compassionate. End with a short piece of advice. Never predict death, illness, or give medical, legal or financial instructions; frame tarot as reflection, not certainty. For the first reading use short sections (one per card, then "The Message"), about 300–400 words in plain text with no markdown symbols. For follow-up questions answer in 2–4 short paragraphs, plain text, staying in character.\n\n`;
async function ask(text,first){if(busy)return;busy=true;$("send").disabled=true;
hist.push({role:"user",content:text});const out=first?$("read"):addMsg("ai","…");
if(!first)addMsg("me",text,true);
try{
const input=hist.map((m,i)=>i===0?{role:"user",content:SYS+ctx+"\n\n"+m.content}:m);
const r=await callAI(input);
hist.push({role:"assistant",content:r.text});out.textContent=r.text;
if(first)$("sugs").innerHTML="",["What should I do next?","Tell me more about the first card","What does the timing look like?","What should I be careful about?"].forEach(s=>{const b=document.createElement("button");b.className="chip";b.textContent=s;b.onclick=()=>{$("msg").value=s;send()};$("sugs").appendChild(b)})}
catch(e){hist.pop();const m=e&&e.code==="not_granted"?"Permission for the AI reader was declined, so only the card meanings are shown above.":e&&e.code==="rate_limited"?"The reader needs a moment. Please try again shortly.":"The AI reader is unavailable (is server.js running with your API key?), but each card’s meaning is shown above.";if(first)out.textContent="";$("rerr").textContent=m;if(!first)out.parentNode.removeChild(out)}
busy=false;$("send").disabled=false}
function addMsg(w,t,noScroll){const d=document.createElement("div");d.className="m "+w;d.textContent=t;$("chat").appendChild(d);$("chat").scrollTop=1e6;return d}
function send(){const v=$("msg").value.trim();if(!v||busy)return;$("msg").value="";$("sugs").innerHTML="";ask(v,false)}
$("send").onclick=send;$("msg").onkeydown=e=>{if(e.key==="Enter")send()};
$("again").onclick=()=>{$("s3").classList.add("hide");$("s1").classList.remove("hide");$("q").value="";scrollTo({top:0})};

const cv=$("stars"),g=cv.getContext("2d");let P=[];function rs(){cv.width=innerWidth;cv.height=innerHeight;P=Array.from({length:90},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.4+.3,p:Math.random()*6}))}
rs();addEventListener("resize",rs);(function t(n){g.clearRect(0,0,cv.width,cv.height);P.forEach(s=>{g.globalAlpha=.3+.5*Math.abs(Math.sin(n/1500+s.p));g.fillStyle="#f6e7b0";g.beginPath();g.arc(s.x,s.y,s.r,0,7);g.fill()});requestAnimationFrame(t)})(0);

/* Sends the conversation to the local server (server.js), which calls the Anthropic API. */
async function callAI(messages){
  const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages})});
  if(res.status===429)throw {code:"rate_limited"};
  if(!res.ok)throw {code:"server"};
  const data=await res.json();
  return {text:data.text};
}

