
const $=s=>document.querySelector(s), esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function icon(name,size=15,x=0,y=0){
return `<svg aria-hidden="true" width="${size}" height="${size}" x="${x}" y="${y}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name]||icons.box}</svg>`
}
const entities={
 c:['Browser','laptop','sand','Runs the frontend and paints the result.','render/4'],
 f:['Frontend','code-xml','mint','Handles events, updates state and requests data.','components/2'],
 g:['Gateway','network','gold','Matches a request to the correct service.','routing/2'],
 a:['Backend','server','blue','Runs the application rules and coordinates storage.','layers/2'],
 k:['Cache','zap','mint','Stores a temporary copy to avoid repeated reads.','request-journey/8'],
 d:['Database','database','purple','Keeps records and commits transactions.','transactions/2'],
 e:['Web host','globe','gold','Serves static assets, often from a nearby edge.','cdn/3'],
 o:['Storage','hard-drive','purple','Holds durable objects such as cover images.','cdn/2'],
 n:['DNS','globe','gold','Returns an address for a host name.','dns/2'],
 p:['Screen','monitor','purple','Shows the latest rendered view.','render/4'],
 b:['Badge','bookmark','gold','Displays the count from shared state.','components/3'],
 h:['Handler','braces','gold','Parses input and translates outcomes to responses.','layers/1'],
 i:['Index','list-tree','mint','Maps a search key to stored records.','indexes/2'],
 u:['Orders','shopping-cart','blue','Checks purchases and creates order records.','idempotency/2'],
 w:['Worker','settings','green','Consumes messages and performs background work.','jobs/3'],
 q:['Queue','mail','gold','Buffers pending messages for consumers.','queues/2'],
 r:['Worker B','settings','blue','Adds parallel processing capacity.','queues/3'],
 t:['Reviews','book-open','purple','Provides the reviews for the requested book.','fanout/3'],
 s:['Session','shield-check','mint','Associates a session with an identity.','auth/2'],
 v:['Git','git-branch','orange','Records source changes and triggers builds.','ci/1'],
 x:['Tests','flask-conical','mint','Executes checks and reports failures.','unit/2'],
 j:['Build','package','purple','Packages tested assets for deployment.','ci/3'],
 l:['Replica','database','purple','Serves reads after copying changes from the primary.','transactions/4'],
 y:['Server B','server','blue','Shares traffic with another stateless instance.','rollout/3']
}
function entity(k,id){
 if(id=='journey')return currentProject.actors[k]
 if(id?.startsWith('study-')){
 const l=catalogue.find(l=>l.id==id),j=roles.indexOf(k)
 return [l.labels[j],['monitor','workflow','settings','layers'][j],['mint','gold','blue','purple'][j],l.why,id+'/4']
 }
 if(id=='custom')return [([...target.slice(1,4),'Gateway','Queue','Cache'])['catgqk'.indexOf(k)],...entities[k].slice(1)]
 
 const overrides={sql:{b:['Loans','database','purple'],d:['Books'],a:['Query']},webhooks:{w:['Sender','send'],t:['Receiver','inbox']},rpc:{w:['Stream','radio']},rollout:{a:['Stable v1'],j:['Canary v2','server']},'catalogue':{a:['Server A']},'delivery':{t:['Receiver','inbox'],w:['Sender A','send'],r:['Sender B','send'],u:['Events']},orders:{a:['Orders A','shopping-cart'],y:['Orders B','shopping-cart']},render:{f:['DOM','list-tree']},validation:{h:['Handler']},queues:{w:['Worker A']},fanout:{a:['Books']},auth:{s:['Identity']}}
 let item=[...entities[k]],ov=overrides[id]?.[k]
 if(ov)item.splice(0,ov.length,...ov)
 if(id=='sql'&&k=='b')item.splice(3,2,'Loan records refer to books by their IDs.','sql/2')
 if(item[0]=='Receiver')item.splice(3,2,'Accepts a delivery and checks its event ID.','webhooks/2')
 if(id=='rpc'&&k=='w')item.splice(3,2,'Keeps a subscription open for successive messages.','rpc/3')
 if(id=='rollout'&&k=='j')item.splice(3,2,'Serves a small share of traffic for comparison.','rollout/2')
 return item
}
function capsule(x,y,label,bg='var(--face)',symbol='',font=14){
 let w=label.length*.61*font+24+(symbol?21:0),h=font+14
 return `<g transform="translate(${x},${y})" class="capsule"><rect x="${-w/2}" y="${-h/2+2}" width="${w}" height="${h}" rx="${h/2}" fill="var(--ink)"/><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${h/2}" stroke="var(--ink)" stroke-width="1.8" fill="${bg}"/>${symbol?icon(symbol,17,-w/2+11,-9):''}<text x="${symbol?10:0}" y="${font*.34}" font-size="${font}" font-weight="750" text-anchor="middle" fill="var(--ink)">${esc(label)}</text></g>`
}
const defs=`<defs><marker id="arrow" orient="auto-start-reverse" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5"><path fill="var(--ink)" d="M0 0L10 5 0 10Z"/></marker>
<linearGradient id="porcelain" x2=".8" y2="1"><stop stop-color="#fffdf7"/><stop offset="1" stop-color="#ece2d6"/></linearGradient>
<linearGradient id="rim"><stop stop-color="#d9cdbc"/><stop offset=".46" stop-color="#eee5d8"/><stop offset=".53" stop-color="#d9cbbb"/><stop offset="1" stop-color="#cfc1b1"/></linearGradient>
<linearGradient id="light" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".74"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="cylinder"><stop stop-color="white" stop-opacity=".45"/><stop offset=".4" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#362456" stop-opacity=".22"/></linearGradient></defs>`
function laptop(loaded,err){
 let keys=''
 for(let j=0;j<4;j++)for(let i=0;i<11;i++)keys+=`<rect x="${i*7.7+4}" y="${j*6.6+4}" width="6" height="5" rx="1"/>`
 return `<g class="object" stroke-linejoin="round">
 <path d="M-105 -10L-10 -57Q0 -62 10 -57L105 -10Q113 -6 113 1V10Q113 17 105 21L11 68Q0 73 -11 68L-105 21Q-113 17 -113 10V1Q-113 -6 -105 -10Z" fill="url(#rim)" stroke="#322921" stroke-width="2.1"/>
 <path d="M-104 -9L-10 -56Q0 -61 10 -56L104 -9Q119 -1 104 7L10 54Q0 59 -10 54L-104 7Q-119 -1 -104 -9Z" fill="url(#porcelain)" stroke="#fff9f0" stroke-width="1.5"/>
 <g style="filter:drop-shadow(0 5px 3px #53392635)">
 <path d="M-75 -12L-75 -76Q-75 -81 -70 -84L7 -123L16 -119V-51L-69 -9Z" fill="#68635c" stroke="#221e1a" stroke-width="2"/>
 <g transform="matrix(.92 -.46 0 1 -69 -80)">
 <rect width="94" height="72" fill="#373431" stroke="#211e1b" stroke-width="2" rx="4"/>
 <rect x="5" y="5" width="84" height="61" rx="2" fill="#fffaf2"/>
 <path fill="#dedbd3" d="M5 5H89V15H5Z"/><circle cx="10" cy="10" r="1.7" fill="#cc7050"/><circle cx="15" cy="10" r="1.7" fill="#d7b355"/><circle cx="20" cy="10" r="1.7" fill="#68aa71"/><rect x="26" y="8" width="57" height="4" rx="2" fill="white"/>
 ${err?'<text x="47" y="46" font-size="19" font-weight="800" fill="#c0392b" text-anchor="middle">404</text>':`<rect x="11" y="20" width="26" height="39" rx="2" fill="#315f60"/><rect x="14" y="20" width="23" height="39" rx="1" fill="#82bcb1"/><circle cx="28" cy="31" r="5" fill="#ffe599"/><path fill="#458584" d="M14 48L21 35L27 42L33 38L37 44V57H14Z"/><path fill="#244849" d="M14 49L19 44L25 50L37 43V58H14Z"/>
 <rect x="43" y="23" width="39" height="5" rx="1" fill="#413847"/><path d="M43 34H72M43 40H66" stroke="#c9bdae" stroke-width="3"/><rect x="43" y="46" width="31" height="11" rx="2" fill="${loaded?'#a6d38b':'#c9afe8'}" stroke="#423940" stroke-width=".9"/>
 ${loaded?'<path d="M55 51l3 3 5-6" stroke="#365134" stroke-width="1.6" fill="none"/>':'<path d="M65 49l4 15 3-4 4 5 3-2-4-5 5-1Z" fill="white" stroke="#222" stroke-width="1.5"/>'}`}
 </g>
 <g transform="matrix(.92 -.46 1 .5 -69 -8)"><rect y="2" width="94" height="53" rx="4" fill="#bcb0a4" stroke="#292521" stroke-width="2"/><rect width="94" height="53" rx="4" fill="#eeeae4" stroke="#302b26" stroke-width="1.4"/>
 <g fill="#fff" stroke="#a1968c" stroke-width=".68">${keys}<rect x="32" y="34" width="30" height="14" rx="1.5"/></g></g></g></g>`
}
function device(label,symbol,color,k) {
 let body=k=='p'?
 `<path d="M-23 39L21 18L47 31L2 53Z" fill="#cec4b9"/><path d="M-3 31V1L19 -10V21L10 35Z" fill="#bab2b1"/><g transform="matrix(1 -.5 0 1 -58 -20)">
 <rect width="114" height="84" fill="#7a7571" rx="6"/><rect x="5" y="3" width="114" height="84" rx="6" fill="#38332f"/><rect x="12" y="10" width="100" height="70" fill="#fffdf3" stroke-width="1"/>
 <rect x="18" y="17" width="88" height="11" rx="2" fill="#b890dc" stroke="none"/>
 ${[0,1,2].map((i)=>`<rect x="${18+i*31}" y="35" width="25" height="23" rx="2" fill="${['#a7d9d4','#f5cf87','#cfe3b2'][i]}" stroke="none"/><path d="M${18+i*31} 64h24m-24 6h16" stroke="#9a9286"/>`).join('')}</g>`:
 `<path fill="#e9bd73" d="M-76 -6L18 -53L77 -24V18L-18 65L-76 36Z"/><path fill="#f6e6c9" d="M-76 -6L18 -53L77 -24L-18 24Z"/>
 ${[0,1,2].map(i=>`<g transform="matrix(1 .5 0 1 ${-19-i*23} ${-74+i*11.5})"><rect width="63" height="47" rx="4" fill="#fffaf2"/><path d="M1 2L31 25L62 2" fill="none"/></g>`).join('')}
 <path d="M-76 -6L-18 24L77 -24V18L-18 65L-76 36Z" fill="#f5ca82"/><path d="M-18 24L77 -24V18L-18 65Z" fill="#dba357"/>`
 return `<g class="object" stroke="#292521" stroke-width="2.2" stroke-linejoin="round">${body}</g>${capsule(0,89,label,'var(--face)',symbol,16)}`
}
function block(label,symbol,color,k,filled){
 if(k=='p'||k=='q')return device(label,symbol,color,k)
 const db=symbol=='database',queue=k=='q',s=queue?1.12:1
 return `<g class="object ${color}" stroke-linejoin="round" stroke="#292521" stroke-width="2.3" style="color:#241f1b">
 ${db?`<path d="M-53 -42V35A53 25 0 0 0 53 35V-42" fill="var(--paint)"/><path d="M-53 -42V35A53 25 0 0 0 53 35V-42" fill="url(#cylinder)"/>
 <path d="M-53 -17A53 25 0 0 0 53 -17M-53 9A53 25 0 0 0 53 9" fill="none" stroke-width="1.5"/>
 <ellipse cy="-42" rx="53" ry="25" fill="var(--paint)"/><ellipse cy="-42" rx="52" ry="24" fill="url(#light)" stroke="none"/>
 ${[-10,16,42].map(y=>`<circle cx="34" cy="${y}" r="3" fill="#edffcb" stroke-width="1.3"/>`).join('')}
 ${icon(symbol,24,-12,-54)}`:`<g transform="scale(${s} 1)">
 <path d="M-72 -25Q-72 -34 -62 -39L-11 -64Q0 -69 11 -64L62 -39Q72 -34 72 -25V20Q72 30 62 35L11 60Q0 65 -11 60L-62 35Q-72 30 -72 20Z" fill="var(--paint)"/>
 <path d="M0 4L71 -31V20Q71 29 61 34L10 59Q5 62 0 62Z" stroke="none" fill="#3a213b" opacity=".1"/>
 <path d="M-65 -36L-11 -63Q0 -68 11 -63L65 -36Q76 -30 65 -25L10 2Q0 7 -10 2L-65 -25Q-76 -30 -65 -36Z" stroke="#fff" stroke-opacity=".64" stroke-width="1.2" fill="url(#light)"/>
 </g>${icon(symbol,29,-14.5,-46)}
 <text text-anchor="middle" y="26" font-size="${label.length>9?13:label.length>8?16:18}" font-weight="800" fill="#28231e" stroke="none">${label}</text>
 ${k=='k'&&filled?'<rect x="-17" y="32" width="34" height="18" rx="5" fill="#f0ffe8" stroke-width="1.4"/><text font-size="14" text-anchor="middle" y="46" font-weight="800" stroke="none">42</text>':''}`}
 </g>${db?capsule(0,89,label,'var(--face)','database',16):''}`
}
const layouts={c:[[396,220,.97]],two:[[240,255,.96],[495,126,1]],three:[[134,237,.83],[383,113,.89],[625,237,.89]],four:[[101,225,.70],[290,126,.8],[473,224,.8],[660,123,.8]],five:[[97,218,.68],[278,124,.77],[456,216,.78],[645,108,.76],[645,309,.76]],fork:[[128,194,.82],[349,194,.88],[605,78,.82],[605,298,.82]],diamond:[[103,202,.74],[360,93,.78],[654,203,.77],[360,300,.78]],fan:[[124,237,.83],[367,113,.89],[623,237,.89],[369,302,.84]],pair:[[225,255,1],[522,111,1]],six:[[83,210,.64],[255,103,.7],[255,300,.7],[453,111,.7],[453,298,.7],[656,202,.7]]}
function places(s,id){
 let n=s.nodes.length
 if(s.coords)return s.coords
 if(n==1)return layouts.c
 if(id.startsWith('study-')&&n===4)return catalogue.find(l=>l.id===id).parallel?layouts.fork:catalogue.findIndex(l=>l.id===id)%2?layouts.four:layouts.diamond
 if(n==2)return s.nodes[0]=='c'?layouts.two:layouts.pair
 if(id=='request-journey'&&n>=4)return layouts.five
 if(n==5&&id=='auth')return [[87,220,.68],[275,84,.72],[309,277,.75],[481,164,.75],[664,265,.75]]
 if(n==4){
 if(['validation','integration'].includes(id))return layouts.diamond
 if(['routing','components','fanout','queues','rollout','graphql'].includes(id))return layouts.fork
 if(['jobs','webhooks','unit','ci','transactions'].includes(id))return layouts.diamond
 }
 if(id=='invalidation'&&n==3)return [[216,190,.95],[516,84,.83],[516,274,.81]]
 return layouts[['','','two','three','four','five','six'][n]]
}
function board(){
 return `<div class="board"><div class="grid"></div><div class="hud"></div><div class="transport">
 <button data-action="replay" title="Replay this step (R)">${icon('rotate-ccw',13)}Replay</button>
 <button data-action="pause" title="Pause or resume (Space)"></button>
 <button data-action="expand" aria-label="Expand diagram" title="Expand diagram">${icon('maximize-2',13)}</button></div>
 <div class="scene"><svg id="world" viewBox="0 0 760 400" role="group" aria-label="Architecture diagram">${defs}<g id="paths"></g><g id="traffic"></g><g id="nodes"></g><g id="notes"></g></svg></div>
 <div class="trace" aria-hidden="true"></div><button class="inspect" data-lab="packet" title="Inspect transfer" aria-label="Inspect transfer">${icon("scan-search",14)} Inspect</button><div class="legend"><span>request</span><span>response</span><span>event</span><span>error</span></div><div class="compare"></div></div>`
}
let touring=false,tourTarget="",activeLeg=-1,progressLine,clock=0,prev=0,raf=0,paused=false,duration=0,events=[],activeStep,sceneId,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function syncPlay(){let btn=$('[data-action=pause]');if(btn)btn.innerHTML=icon(paused?'play':'pause',13)+(paused?'Play':'Pause')}
function animate(t){
 let elapsed=t-clock
 for(const e of events){
 if(elapsed>=e.start-100&&elapsed<e.start+e.time+70&&activeLeg!==e.index){
 activeLeg=e.index
 if(sceneId=='journey')document.querySelectorAll('.hoplist li').forEach((el,i)=>el.classList.toggle('now',i==e.index))
 progressLine.innerHTML=e.label
 }
 let p=(elapsed-e.start)/e.time
 if(p>=0&&p<=1){
 const pt=e.path.getPointAtLength((e.reverse?1-p:p)*e.len)
 e.token.setAttribute('transform',`translate(${pt.x},${pt.y})`)
 e.token.style.visibility='visible'
 }else e.token.style.visibility='hidden'
 if(p>1&&p<1.38)e.to.classList.add('received')
 else if(p>=1.38&&e.to.classList.contains("received"))e.to.classList.remove('received')
 }
}
function tick(t){
 if(!paused&&!reduce&&events.length){
 if(prev)clock-=Math.min(180,t-prev)
 prev=t
 if(autoProject&&currentProject&&-clock>duration){
 if(projectStep<currentProject.steps.length-1){goStage(projectStep+1,true);return}
 autoProject=false;tourSwitch()
 }
 if(touring&&-clock>duration+1050){
 if(step<6){tourTarget=href(lessonNow,step+1);location.hash=tourTarget;return}
 stopTour()
 }
 if(!touring&&-clock>duration)clock=0
 animate(0);raf=requestAnimationFrame(tick)
 }
}
function replay(reset=true){
 cancelAnimationFrame(raf);prev=0
 if(reset){activeLeg=-1;progressLine=$('.trace');progressLine.innerHTML=events.length&&!reduce?events[0].label:'';clock=0;document.querySelectorAll('.received').forEach(el=>el.classList.remove('received'));animate(0)}
 syncPlay()
 if(!paused&&!reduce&&events.length)raf=requestAnimationFrame(tick)
}
function draw(s,id,metrics,compare=''){
 activeStep=s;sceneId=id
 const first=id=='request-journey',pos=places(s,id),nodes=[...s.nodes],coords=Object.fromEntries(nodes.map((k,i)=>[k,pos[i]]))
 const old=[...document.querySelectorAll('#nodes .node')]
 const before=[...document.querySelectorAll('.metric strong')].map(v=>v.textContent)
 $('.hud').innerHTML=metrics.map(([title,value,ic],i)=>`<${first&&i===0&&s.values[0]!='—'?'button data-action="latency" title="See latency breakdown"':'div'} class="metric ${before.length&&before[i]!=String(value)?'updated':''}"><small>${icon(ic||'activity',11)}${esc(title)}</small><strong>${esc(value)}</strong></${first&&i===0&&s.values[0]!='—'?'button':'div'}>`).join('')
 $('.board').classList.toggle('comparing',!!compare);$('.compare').innerHTML=compare?['Cold','Warm','Missing'].map(x=>`<button data-case="${x}" class="${compare==x?'chosen':''}">${x}</button>`).join(''):''
 $('#world').setAttribute('aria-label',`${s.title}. ${nodes.map(k=>entity(k,id)[0]).join(', ')}. ${s.tag}`)
 old.filter(el=>!coords[el.dataset.node]).forEach(el=>el.remove())
 nodes.forEach((k,i)=>{
 let [x,y,scale]=pos[i], [label,sym,color]=entity(k,id)
 let el=old.find(n=>n.dataset.node==k)
 if(!el){el=document.createElementNS('http://www.w3.org/2000/svg','g');el.setAttribute('class','node enter');$('#nodes').append(el)}
 el.dataset.node=k;el.setAttribute('tabindex','0');el.setAttribute('role','button');el.setAttribute('aria-label',`Inspect ${label}`)
 el.style.transform=`translate(${x}px,${y}px) scale(${scale})`
 el.innerHTML=`<title>${label} · Select for details</title><g class="art">${k=='c'&&!id.startsWith('study-')?laptop(first&&s.values[1]=='200'||id=='journey'&&s.cap=='Render',first&&s.values[1]=='404'||id=='journey'&&s.cap=='Failure'&&s.code=='404')+capsule(0,103,first&&nodes.length>1?'Frontend':label,'var(--face)','user'):block(label,sym,color,k,first&&['Fill','Reply','Hit','Recap'].includes(s.caption)&&s.values[1]!='404')}</g>`
 })
 let groups=s.route.trim()?s.route.trim().split(' ').map(g=>g.split('+')):[]
 let connections=new Map()
 function connect(a,b,live){
 const key=[a,b].sort().join('');if(!connections.has(key))connections.set(key,{a,b})
 let line=connections.get(key)
 if(live)line[line.a==a?'end':'start']=true
 }
 let lesson=lessons.find(l=>l.id===id)
 if(lesson)for(const step of lesson.steps)for(const leg of step.route.split(/[ +]/))if(leg&&coords[leg[0]]&&coords[leg[2]])connect(leg[0],leg[2],false)
 for(let edge of (s.idle||[]))connect(...edge,false)
 for(let r of groups.flat())connect(r[0],r[2],true)
 let lines=''
 for(let [key,l] of connections){
 let [x,y,z]=coords[l.a],[X,Y,Z]=coords[l.b],dx=X-x,dy=Y-y,D=Math.hypot(dx,dy)
 let start=(l.a=='c'?85:entity(l.a,id)[1]=='database'?59:77)*z/D,end=(l.b=='c'?85:entity(l.b,id)[1]=='database'?59:77)*Z/D
 let d=`M${x+dx*start},${y+dy*start} L${X-dx*end},${Y-dy*end}`
 if(id=='catalogue'&&key=='dy'&&nodes.length==6)continue
 if(id=='catalogue'&&key=='ad'&&nodes.length==5)d='M345 112 Q490 244 589 247'
 if(s.curves?.[key]) d=s.curves[key]
 lines+=`<path id="link-${key}" class="${l.start||l.end?'route':'idle'}" d="${d}" fill="none" stroke="var(--ink)" stroke-width="2.2" ${l.start?'marker-start="url(#arrow)"':''} ${l.end?'marker-end="url(#arrow)"':''}/>`
 }
 $('#paths').innerHTML=lines
 $('#traffic').innerHTML='';events=[]
 let delay=470
 for(let [index,group] of groups.entries()){
 let longest=0
 for(let r of group){
 const key=[r[0],r[2]].sort().join(''),path=$('#link-'+key),len=path.getTotalLength(),time=Math.max(570,len*4.2)
 let token=document.createElementNS('http://www.w3.org/2000/svg','g')
 token.setAttribute('stroke','#2c241f');token.setAttribute('stroke-width','1.7')
 token.innerHTML=r[1]=='~'?'<rect x="-10" y="-7" width="20" height="14" fill="#e7ddf5" rx="2"/><path d="M-9 -6L0 1L9 -6" fill="none"/>':r[1]=='!'?'<circle r="8" fill="#dc6c57"/><path d="M-3 -3L3 3M-3 3L3 -3" stroke="white"/>':`<circle r="5.7" fill="${r[1]=='<'?'#a6d38b':'#ffb46b'}"/>`
 $('#traffic').append(token)
 const label='<b>'+ (index+1)+' / '+groups.length+'</b> '+(group.length>1?'Parallel calls':entity(r[0],id)[0]+' → '+entity(r[2],id)[0])
 events.push({index,label,path,len,time,token,start:delay,reverse:connections.get(key).a!=r[0],to:$(`[data-node="${r[2]}"]`)})
 longest=Math.max(time,longest)
 }
 delay+=longest+170
 }
 duration=delay+680
 let [x,y,z]=pos[0],label=s.tag
 $('#notes').innerHTML=first?
 (nodes.length<=2?capsule(x-(nodes.length==1?39:12),y-z*139,label,'var(--face)','globe',nodes.length==1?15:14):capsule(375,350,label,s.values[1]=='404'?'var(--rose)':s.values[1]=='200'?'var(--green)':'var(--face)',s.values[1]=='404'?'triangle-alert':s.values[1]=='200'?'check':'terminal',15))
 :``
 $('.scene').querySelector('.snippet')?.remove()
 if(!first&&label)$('.scene').insertAdjacentHTML('beforeend',`<div class="snippet">${icon(s.route.includes('!')?'triangle-alert':'terminal',14)}${esc(label)}</div>`)
 replay()
}

