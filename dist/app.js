const save=(key,value)=>{try{localStorage.setItem('stack-'+key,JSON.stringify(value))}catch{}}
let dark=read('dark',false),done=new Set(read('completed',[])),answers=read('practice',{}),lessonNow=lessons[0],step=0,page='',openFolders=new Set([0]),expanded=false,progressOpen=false,caseName='Cold',path=[],lastRoute=read('last','#/request-journey/1'),exercise=-1,selection=null,scale=0
const pad=n=>String(n).padStart(2,'0'),href=(l,i)=>`#/${l.id}/${i+1}`,tabs=['Learn','Practice','Blueprints','Cheatsheets']
function header(){
 document.documentElement.classList.toggle('dark',dark)
 $('header').innerHTML=`<button data-action="menu" class="menu" aria-label="Course menu">${icon('panel-left',19)}</button><a class="brand" href="#/request-journey/1"><img width="25" height="25" src="stack.svg" alt=""><b>Full Stack <em>Architecture</em></b></a>
 <nav>${tabs.map((name,i)=>`<a class="${name==page?'chosen':''}" ${name==page?'aria-current="page"':''} href="${i?'#/'+name.toLowerCase():lastRoute}">${icon(['book-open','settings','panels-top-left','layout-grid'][i],14)}${name}</a>`).join('')}</nav>
 <div class="tools"><button class="search" data-action="search" aria-label="Search the course">${icon('search',14)}<span>Search lessons & concepts…</span><kbd>Ctrl K</kbd></button><button data-action="about" title="Course information" aria-label="Course information">${icon('globe',14)} EN</button><button class="theme" aria-label="Switch to ${dark?'light':'dark'} theme" data-action="theme">${icon(dark?'sun':'moon',15)}</button><strong class="signature">@the.suryaputraa</strong></div>`
}
function sidebar(){
 let side=$('aside'),scroll=side.querySelector('.tree')?.scrollTop||0
 const count=m=>m.items.filter(l=>done.has(l.id)).length+'/'+m.items.length
 side.innerHTML=`<div class="course">${icon('folder',17)}Course<small>${lessons.length} lessons</small><button data-action="menu" class="menu" aria-label="Close menu">${icon('x')}</button></div>
 <a class="labs-link" href="#/studio">${icon("terminal",14)} Engineering labs</a><a class="labs-link project-link" href="#/projects">${icon("layers",14)} Real-world projects</a><div class="tree">${modules.map((m,i)=>`<div class="branch tint${i%12}"><button data-folder="${i}" aria-expanded="${openFolders.has(i)}">${icon('chevron-right',12)}${icon('folder',16)}<span>${pad(i+1)}. ${m.name}</span><small>${count(m)}</small></button>
 <div class="leaves" ${openFolders.has(i)?'':'inert'}><div>${m.items.map(l=>`<a href="${href(l,0)}" ${l===lessonNow?'class="chosen" aria-current="page"':''}>${icon(done.has(l.id)?'circle-check':'file',13)}${l.name}</a>`).join('')}</div></div></div>`).join('')}</div>
 <div class="progress panel"><button data-action="progress" aria-expanded="${progressOpen}">Progress<span>${done.size} / ${lessons.length}</span>${icon('chevron-right',13)}</button>
 <div class="leaves" ${progressOpen?'':'inert'}><div>${modules.map(m=>`<div class="summary">${m.name}<b>${count(m)}</b></div>`).join('')}<progress max="${lessons.length}" value="${done.size}"></progress></div></div></div>`
 $('.tree').scrollTop=scroll
 let link=$('aside .chosen'),box=$('.tree')
 if(link&&(link.offsetTop<box.scrollTop||link.offsetTop+link.offsetHeight>box.scrollTop+box.clientHeight))box.scrollTop=Math.max(0,link.offsetTop-80)
}
function lessonPage(l,i){
 const m=modules[l.m],s=l.steps[i],last=i==l.steps.length-1,next=lessons[l.index+1],prev=lessons[l.index-1]
 let refresh=page!='Learn'||lessonNow!==l||!$('#world')
 page='Learn';lessonNow=l;step=i;caseName='Cold';lastRoute=href(l,i);save('last',lastRoute)
 if(last&&(!l.labels||scores[l.id+2])){done.add(l.id);save('completed',[...done])}
 if(refresh)openFolders=new Set([l.m]);else openFolders.add(l.m)
 if(refresh){
 $('main').className='learn'
 $('main').innerHTML=`<div class="shade" data-action="menu"></div><aside aria-label="Course"></aside>
 <article class="sheet panel"><div class="head"><div class="crumb">${pad(l.m+1)}. ${m.name} <span>/</span> Lesson ${l.pos+1} of ${m.items.length}</div>
 <div class="headline"><h1>${l.name}</h1><div class="pills"><span>${icon('clock',11)}${l.steps.length} min</span><span>${icon('chart-no-axes-column',12)}${l.m<8?'Beginner':l.m<23?'Intermediate':'Advanced'}</span><span>${icon('list-ordered',12)}${l.steps.length} steps</span></div></div>
 <p>${l.question}</p></div>${board()}<section class="timeline panel"></section></article>
 <section class="rail"><div class="guide panel"><div class="topline"></div><div class="guide-copy" aria-live="polite"></div><div class="foot"></div></div>
 <div class="goals panel"></div></section>`
 }
 sidebar()
 $('.timeline').innerHTML=`<div class="timeline-title">In this lesson<span>Step ${i+1} of ${l.steps.length}</span></div><div class="strip"><div class="markers" style="--n:${l.steps.length};--pct:${100*i/(l.steps.length-1)}%">${l.steps.map((v,j)=>`<button data-step="${j}" ${i==j?'aria-current="step"':''} class="${j<i?'past':''}" title="${v.title}"><b>${j+1}</b><span>${v.caption}</span></button>`).join('')}</div></div>`
 let marker=$('[aria-current=step]'),strip=$('.strip')
 strip.scrollLeft=marker.offsetLeft-(strip.clientWidth-marker.offsetWidth)/2
 $('.topline').innerHTML=`Step ${i+1} / ${l.steps.length}<span class="pill ${s.kind=='Error'?'danger':i?'success':''}">${s.kind}</span>`
 $('.guide-copy').innerHTML=`<div class="fresh"><h2>${s.title}</h2>${s.body.split(/(?<=\.) (?=[A-Z])/).reduce((a,t,j)=>a+(j==2?'</p><p>':' ')+esc(t),'<p>')}</p>
 ${s.quiz?question(l,[2,4,6].indexOf(i)):''}<div class="callout">${icon('sparkles',22)}<div><small>Key idea</small>${esc(s.tip)}</div></div>
 ${i?`<h3>What changed</h3><div class="change"><i>+</i>${esc(s.change)}</div>${!l.index?`<div class="change"><i>~</i>${esc(s.tag)}</div>`:''}`:''}</div>`
 $('.guide-copy').scrollTop=0
 $('.foot').innerHTML=`<div class="actions"><button data-action="back" ${!i&&!prev?'disabled':''}>${icon('arrow-left',13)} Back</button><button class="chosen" data-action="next">${last?(next?`Next: ${next.name}`:'Start practice'):`Next: ${l.steps[i+1].caption}`}${icon('arrow-right',14)}</button></div>
 <div class="hints">${icon('keyboard',13)} <kbd>←</kbd><kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</div>`
 $('.goals').innerHTML=`<h3>You’ll learn</h3>${l.goals.map(([n,title])=>`<div class="${i+1>=n?'checked':''}"><i>${i+1>=n?icon('check',11):''}</i>${title}</div>`).join('')}`
 lessonScene()
 $('.tour')?.remove()
 if(!l.index&&(i===0||touring))$('.foot').insertAdjacentHTML('afterbegin',`<button class="tour" data-action="tour">${icon(touring?'x':'play',13)}${touring?'Stop walkthrough':'Play full journey'}</button>`)
}
function lessonScene(){
 let l=lessonNow,s=l.steps[step]
 const recap=!l.index&&step==9
 if(recap)s={...l.steps[{Cold:6,Warm:7,Missing:8}[caseName]],caption:'Recap',route:{Cold:cold,Warm:warm,Missing:missing}[caseName]}
 draw(s,l.id,!l.index?[['Latency',s.values[0],'timer'],['Status',s.values[1],'activity'],['Cache',s.values[2],'memory-stick'],['DB reads',s.values[3],'database']]:[[s.metric,s.values[0],'activity'],['Components',s.nodes.length,'boxes'],['Transfers',s.route.split(/[ +]/).filter(Boolean).length,'send']],recap?caseName:'')
}
function stepBy(dir){
 if(currentProject)return goStage(projectStep+dir)
 if(touring)stopTour();if(page=='Blueprints'&&path[0]=='blueprints'&&path[1]){if(scale+dir>=0&&scale+dir<6)location.hash=`#/blueprints/${path[1]}/${scale+dir+1}`;return}
 if(page!='Learn')return
 let l=lessonNow,j=step+dir
 if(j<0){l=lessons[l.index-1];if(!l)return;j=l.steps.length-1}
 if(j>=l.steps.length){l=lessons[l.index+1];if(!l){location.hash='#/practice';return}j=0}
 location.hash=href(l,j)
}
const drills=[
 ['Diagnose an incident','A popular book overloads the database','Readers send 1,000 reads/s. The database can handle 400. Nine out of ten reads ask for the same fresh records. Which change brings reads below capacity?','request-journey/8',
 ['Add one web server','Cache repeated reads','Retry slow reads'],
 [['cad','c>a a>d','1,000','Over capacity'],['cayd','c>a+c>y a>d+y>d','1,000','More web capacity leaves the same 1,000 queries reaching the database.'],['cakd','c>a a>k k<a a<c','100','A 90% hit rate leaves 100 reads/s for storage. Set an expiry so old copies are replaced.'],['cad','c>a a>d c>a a>d','2,000','With one retry for every read, load doubles while capacity stays fixed.']],1],
 ['Find the weak point','A form accepts invalid quantities','A form checks for a positive quantity, but the database still records zero-copy reservations. Select the component on the diagram that should reject the request before a write.','forms/3',
 ['Browser','Frontend','Backend','Database'],
 [['cfad','c>f f>a a>d','1','Invalid row stored'],['cfad','c>f f>a a>d','1','The browser can show feedback, but all clients need a common check.'],['cfad','f>a a>d','1','The frontend already checks. Another client can send its own input.'],['cfad','f>a a!f f!c','0','The backend enforces the quantity rule and returns 422 before calling storage.'],['cfad','a>d d!a','0','A database constraint helps, but this still attempts a write. Which layer can return a field error first?']],2],
 ['Calculate a result','Two services, one page','The book takes 20 ms and reviews take 35 ms. The gateway starts them together and waits for both. Ignore other costs. How long does it wait?','fanout/3',
 ['20 ms','55 ms','35 ms'],
 [['cgat','g>a+g>t','—','Two calls start'],['cgat','g>a a<g','20 ms','Only the book has arrived. Reviews need another 15 ms.'],['cgat','g>a a<g g>t t<g','55 ms','This is the serial route. Parallel calls overlap.'],['cgat','g>a+g>t a<g+t<g g<c','35 ms','Both start together. The longer call determines when the combined result is ready.']],2]
]
function catalog(title,question,cards){
 if(title=='Practice')cards.push(...toolsList.filter(t=>t[0]!='projects').map(([url,name,text,ic])=>card(url,ic,'Hands-on',name,text)))
 if(title=='Blueprints')cards.unshift(card('projects','layers','25 walkthroughs','Real-world projects','Follow a complete full-stack walkthrough, then build the request path yourself.'),card('studio/play/1','network','Interactive','Architecture playground','Connect your components and run the path.'),card('studio/scale/1','activity','Interactive','Traffic simulator','Follow growth from one user to ten million.'))
 $('main').className='index'
 $('main').innerHTML=`<section><h1>${title}</h1><p>${question}</p><div class="cards">${cards.join('')}</div></section>`
}
const card=(url,ico,label,title,text)=>`<a class="panel item" href="#/${url}"><small>${icon(ico,19)}${esc(label)}</small><h2>${esc(title)}</h2><p>${esc(text)}</p></a>`
function lab(title,question,rail,extra=''){
 $('main').className='lab'
 $('main').innerHTML=`<article class="sheet panel"><div class="head"><a class="crumb" href="#/${page.toLowerCase()}">${page} / All ${page.toLowerCase()}</a><h1>${title}</h1><p>${question}</p></div>${board()}${extra}</article><section class="panel lab-guide">${rail}</section>`
}
function practice(){
 exercise=Number(path[1])-1;let entry=drills[exercise]
 if(!entry)return catalog('Practice','Choose a problem, predict the outcome and test your answer.',drills.map(([type,title,desc],i)=>card('practice/'+(i+1),['activity','scan-search','timer'][i],type+(answers[i]?' · Solved':''),title,desc)))
 let [type,title,desc,lesson,choices,outcomes,key]=entry, [nodes,route,result,message]=outcomes[selection===null?0:selection+1]
 let ok=key==selection
 if(ok){answers[exercise]=true;save('practice',answers)}
 lab(title,type,`<h2>${type}</h2><p>${desc}</p><div class="choices">${choices.map((c,j)=>`<button class="${selection==j?ok?'chosen':'danger':''}" data-answer="${j}">${c}</button>`).join('')}</div>${selection!==null?`<div class="feedback ${ok?'success':'danger'}"><b>${ok?'Correct':'Try again'}</b><p>${message}</p></div><button class="raised" data-action="undo">${icon('undo-2')} Undo</button> <button class="raised" data-action="undo">Try again</button>`:''}<a class="backlink" href="#/${lesson}">Review the lesson</a>`)
 draw({title,nodes,route,coords:nodes=="cayd"?[[98,206,.7],[352,77,.74],[352,306,.74],[642,198,.79]]:undefined,tag:selection===null?message:choices[selection],idle:exercise==0&&ok?['ad']:exercise==1?['cf','fa','ad']:[]},['incident','forms','fanout'][exercise],[[['DB reads/s','Invalid rows','Time'][exercise],result,'activity'],['Result',selection===null?'Baseline':ok?'Solved':'Review','goal']])
}
const plans=[
 ['catalogue','Library catalogue','book-open','Keep popular reads fast as the collection grows.','reads/s',
 ['ad','a>d d<a',25,'One server','A single database answers every query. Repeated reads dominate as traffic rises.','25 DB reads/s'],
 ['akd','a>k k<a',200,'Cache popular titles','With an 80% hit rate only one in five requests reaches the database. One server now handles every cache lookup.','40 DB reads/s'],
 ['gakd','g>a a>k k<a a<g',500,'Route incoming requests','A gateway handles routing and request limits. At 500 reads/s the application server approaches its limit.','100 DB reads/s'],
 ['gaykd','g>a+g>y a>k+y>k k<y+k<a',1000,'Run two instances','Two stateless servers share the cache. With an 80% hit rate, the primary still gets 200 reads/s.','200 DB reads/s'],
 ['gaykd','g>a a>k k<a a>d d<a',2000,'Expand the cache','A larger cache raises the hit rate to 90%. The remaining reads still compete with writes on the primary.','200 DB reads/s'],
 ['gaykdl','g>y y>k k<y y>l l<y y<g',4000,'Add a read replica','Move 300 of 400 misses per second to a replica. Keep freshness-sensitive reads on the primary and monitor replica lag.','100 primary reads/s']],
 ['orders','Order checkout','shopping-cart','Keep one order per purchase while moving slow work off the checkout path.','orders/s',
 ['ad','a>d d<a',5,'Save an order','A single service writes each order. A lost reply makes a repeat submission ambiguous.','1 service'],
 ['gad','g>a a>d d<a a<g',30,'Track operation keys','Forward a purchase key to the service. Store the outcome with the order. One server now handles every checkout.','30 writes/s'],
 ['gayd','g>a+g>y a>d y>d',100,'Share checkout traffic','Two instances use a common database to enforce key uniqueness. Synchronous notifications slow both down.','2 services'],
 ['gadq','g>a a>d a~q a<g',200,'Buffer confirmations','One logical order service records an outbox entry with each order. A relay publishes to the queue. Without consumers, pending messages accumulate.','200 jobs/s'],
 ['gadqw','g>a a>d a~q q~w',300,'Deliver receipts','A worker pool sends receipts. At a capacity of 250/s, the queue grows by 50 messages each second.','+50 waiting/s'],
 ['gadqwr','g>a a>d a~q q~w+q~r',400,'Add consumers','Two pools each handle 250 jobs/s. They can drain a backlog at 100/s if the mail provider keeps up.','500 jobs/s capacity']],
 ['delivery','Webhook delivery','mail','Follow events through queues, delivery attempts and acknowledgements.','events/s',
 ['ut','u~t t<u',10,'Send directly','The order service waits for the receiver. A slow receiver holds up the original request.','1 attempt/event'],
 ['uwt','u~w w~t t<w',50,'Separate delivery','A sender handles delivery details. A burst can still overwhelm the sender.','1 sender'],
 ['uqwt','u~q q~w w~t t<w',100,'Queue events','The queue holds bursts. A sender handles 80/s, so 20 messages accumulate each second.','+20 waiting/s'],
 ['uqwrt','u~q q~w+q~r w~t+r~t',150,'Split across senders','Two senders handle up to 160/s together. Slow acknowledgements can cause repeated deliveries.','160 attempts/s'],
 ['uqwtd','u~q q~w w~t t>d t<w',200,'Deduplicate receipts','The sender pool retries missing responses. The receiver stores event IDs to avoid repeated effects. Storage writes become the limit.','200 unique IDs/s'],
 ['uqwrtd','u~q q~w+q~r w~t+r~t t>d t<w',500,'Limit each destination','Two delivery pools pace attempts by destination. With 10% extra retries, budget 550 attempts/s and watch for slow receivers.','550 attempts/s']]
]
function blueprint(){
 let p=plans.find(v=>v[0]==path[1])
 if(!p)return catalog('Blueprints','Explore six stages of growth for each system. Select any component to see its role.',plans.map(([id,title,sym,q])=>card('blueprints/'+id+'/1',sym,'6 stages',title,q)))
 let [id,title,sym,q,unit,...stages]=p
 scale=Math.min(5,Math.max(0,(Number.parseInt(path[2])||1)-1))
 let [nodes,route,rate,name,body,tag]=stages[scale]
 lab(title,q,`<h3>Stage ${scale+1} / 6</h3><h2>${name}</h2><p>${body}</p><div class="feedback"><b>Sample workload</b><p>${rate.toLocaleString('en-US')} ${unit}</p>${tag}</div><p>Select a component in the diagram for its role and a related lesson.</p><div class="actions"><button data-action="back" ${scale?'':'disabled'}>Back</button><button data-action="next" class="chosen" ${scale<5?'':'disabled'}>Next stage</button></div>`,`<div class="scale">${stages.map((v,i)=>`<a href="#/blueprints/${id}/${i+1}" class="${i==scale?'chosen':''}">${i+1}<span>${v[2]} ${unit}</span></a>`).join('')}</div>`)
 let links={catalogue:['ga','gy','ak','yk','ad','yd','dl','yl'],orders:['ga','gy','ad','yd','aq','qw','qr'],delivery:['uq','qw','qr','wt','rt','td']}[id].filter(([a,b])=>nodes.includes(a)&&nodes.includes(b))
 const positions={gaykd:[[85,200,.72],[288,90,.75],[288,304,.75],[500,90,.73],[637,259,.74]],gaykdl:[[66,190,.66],[244,82,.7],[244,306,.7],[438,190,.7],[660,84,.66],[660,282,.66]],gayd:[[96,195,.75],[355,80,.8],[355,305,.8],[655,194,.78]],gadq:layouts.fork,gadqw:[[79,195,.7],[270,195,.78],[460,86,.76],[460,303,.76],[668,204,.75]],gadqwr:[[70,194,.66],[237,194,.72],[420,79,.68],[420,293,.69],[650,147,.69],[650,333,.68]],uqwrt:[[72,198,.68],[242,198,.73],[436,90,.72],[436,307,.72],[650,198,.74]],uqwrtd:[[63,198,.66],[214,198,.68],[366,85,.67],[366,306,.67],[522,198,.66],[692,198,.66]]}
 draw({nodes,route,tag,title,idle:links,coords:positions[nodes]},id,[[unit,rate,'activity'],['Stage',scale+1+' / 6','layers'],['Components',nodes.length,'boxes']])
}


const sheets=[
 ['HTTP outcomes',[['A new reservation was created','Return 201 and identify the new resource.','status/2'],['A successful response is empty','Handle 204 without parsing a body.','status/3'],['Access is denied','Check identity for 401 and permissions for 403.','auth/3'],['A book does not exist','Render a missing state for 404.','request-journey/9']]],
 ['Caching decisions',[['A cached value is fresh','Read the saved copy and skip the database.','request-journey/8'],['A stale copy passes revalidation','Reuse the body. A 304 carries no message body.','etag/3'],['The title changes','Evict the entry after committing the edit.','invalidation/3']]],
 ['Retry behavior',[['The gateway returns 429','Honor Retry-After before another attempt.','limits/3'],['A GET times out','Check the remaining budget and back off.','retries/3'],['Checkout confirmation is lost','Reuse the operation key with the same payload.','idempotency/3']]],
 ...modules.map(m=>[m.name,m.items.flatMap(l=>l.labels?[[l.input,l.why,l.id+'/4']]:[1,2,3].map(i=>[l.steps[i].title,l.steps[i].tip,l.id+'/'+(i+1)]))])
]
function sheetsPage(){
 let sh=sheets[Number(path[1])-1]
 if(!sh)return catalog('Cheatsheets','Look up a decision and jump to the exact step that demonstrates it.',sheets.map(([title,items],i)=>card('cheatsheets/'+(i+1),'file-text',i<3?'Quick reference':'Module '+pad(i-2),title,i<3?items[0][0]:modules[i-3].items.map(l=>l.name).join(' · '))))
 $('main').className='index'
 $('main').innerHTML=`<section><a href="#/cheatsheets">All cheatsheets</a><h1>${sh[0]}</h1><table class="panel"><thead><tr><th>Scenario</th><th>Decision</th><th>Lesson</th></tr></thead><tbody>${sh[1].map(([a,b,c])=>`<tr><td>${a}</td><td>${b}</td><td><a href="#/${c}">${lessons.find(l=>l.id==c.split('/')[0]).name} · ${c.split('/')[1]}</a></td></tr>`).join('')}</tbody></table></section>`
}
function stopTour(){
 touring=false;tourTarget=''
 $('.tour')?.remove()
}
function navigate(){
 if(location.hash!==projectUrl)autoProject=false
 projectUrl=''
 if(!/^#\/projects\/\d+(\/\d+)?$/.test(location.hash)){currentProject=null;autoProject=false}
 if(touring&&tourTarget!==location.hash)stopTour()
 tourTarget=''
 document.querySelectorAll('dialog[open]').forEach(d=>d.close())
 document.body.classList.remove('drawer')
 path=location.hash.replace(/^#\/?/,'').split('/')
 const tab=tabs.find(t=>t.toLowerCase()==path[0])
 if(['studio','projects','interview'].includes(path[0])){
 cancelAnimationFrame(raf);page=path[0]=='projects'?'Blueprints':'Practice';exercise=-1
 if(path[0]=='studio')studio()
 else if(path[0]=='projects')projectIndex()
 else interview()
 }else if(tab&&tab!='Learn'){
 cancelAnimationFrame(raf);page=tab;selection=null
 if(tab=='Cheatsheets')sheetsPage()
 if(tab=='Blueprints')blueprint()
 if(tab=='Practice')practice()
 }else{
 let l=lessons.find(l=>l.id==path[0])||lessons[0],i=Math.max(0,Math.min(l.steps.length-1,(parseInt(path[1])||1)-1))
 if(location.hash!==href(l,i))history.replaceState(null,'',href(l,i))
 lessonPage(l,i)
 }
 header();if(!currentProject)document.title=(page=='Learn'?lessonNow.name:page)+' · Full Stack Architecture'
 window.scrollTo(0,0)
}
function info(title,content){
 $('#info').innerHTML=`<button data-action="close" aria-label="Close">${icon('x',18)}</button><h2 id="detail">${esc(title)}</h2>${content}`
 $('#info').showModal()
}
let option=0
function search(){
 $('#search').innerHTML=`<div class="query">${icon('search',19)}<input aria-label="Search lessons and concepts" placeholder="Search lessons & concepts…" autocomplete="off"><button data-action="close">Esc</button></div><div class="results"></div>`
 $('#search').showModal();$('#search input').focus()
 $('#search input').oninput=results;results()
}
function results(){
 let q=$('#search input').value.trim().toLowerCase(),html=[...toolsList,...projects.map((p,i)=>['projects/'+(i+1),p[0]]),...['code','terminal','debug','play','scale'].map((v,i)=>['studio/'+v+'/1',['Code labs','Terminal','Debug','Playground','Scale'][i]])].filter(t=>t[1].toLowerCase().includes(q)).map(t=>'<a href="#/'+t[0]+'">'+t[1]+'</a>').join('')
 for(let m of modules){
 let links=''
 for(let l of m.items){
 let all=[l.name,m.name,l.question].join(' ').toLowerCase().includes(q)
 l.steps.forEach((s,i)=>{
 if(all?i==0:[s.tag,s.caption,s.body,s.tip,s.title].join(' ').toLowerCase().includes(q))links+=`<a href="${href(l,i)}">${icon('file-text',14)}${l.name}${all?'':` · ${esc(s.title)}`}</a>`
 })
 }
 if(links)html+=`<h3>${m.name}</h3>`+links
 }
 $('.results').innerHTML=html||'<p>No matches. Try “cache” or “HTTP”.</p>'
 option=0;$('.results').scrollTop=0;$('.results a')?.classList.add('chosen')
}
function expand(){
 const el=$('.board');expanded=!el.classList.contains('expanded');el.classList.toggle('expanded',expanded)
 const b=$('[data-action=expand]');b.innerHTML=icon(expanded?'minimize-2':'maximize-2',13);b.setAttribute('aria-label',expanded?'Close expanded diagram':'Expand diagram');b.title=b.getAttribute('aria-label')
}
const actions={
 tour:()=>{
 if(touring){stopTour();return}
 touring=true;paused=false;reduce=false;tourTarget=href(lessonNow,1);location.hash=tourTarget
 },
 next:()=>stepBy(1),back:()=>stepBy(-1),replay:()=>replay(),pause:()=>{if(reduce){reduce=false;paused=false}else paused=!paused;replay(false)},expand,
 theme:()=>{dark=!dark;save('dark',dark);header()},
 progress:()=>{progressOpen=!progressOpen;toggle($('.progress button'))},
 menu:()=>{if(page!='Learn'&&!currentProject){location.hash='#/studio';return}document.body.classList.toggle('drawer')},
 search,close:()=>document.querySelector('dialog[open]')?.close(),
 undo:()=>{selection=null;practice()},
 about:()=>info('Full Stack Architecture',`<p>English · ${lessons.length} lessons across ${modules.length} modules. Progress stays in this browser.</p><p>Follow the animated paths one step at a time. Select a component to inspect it. Timings and workloads are worked examples.</p><p>Design references include <a href="https://designed-to-scale.vercel.app/" target="_blank" rel="noopener">Designed to Scale</a> and <a href="https://well-kept-secrets.vercel.app/" target="_blank" rel="noopener">Well-Kept Secrets</a>.</p>`),
 latency:()=>info('Illustrative request time',`<p>Transit includes both directions. Playback is slowed down for reading.</p>${[['Browser and gateway',8],['Gateway and service',3],['Cache lookup',1],['Database work',33],['Application work',2],['Cache fill',1]].slice(0,activeStep.values[2]=='HIT'?3:activeStep.values[1]=='404'?5:6).map(([a,b])=>`<div class="summary">${a}<b>${b} ms</b></div>`).join('')}<hr><div class="summary">Total<b>${activeStep.values[0]}</b></div>`)
}
function toggle(el){
 let state=el.getAttribute('aria-expanded')!='true'
 el.setAttribute('aria-expanded',state);el.nextElementSibling.inert=!state
}
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-action],[data-folder],[data-step],[data-case],[data-answer],[data-node],a,dialog')
 if(!el)return
 let d=el.dataset
 if(d.action)actions[d.action]()
 else if(d.folder!=null){let i=+d.folder;openFolders.has(i)?openFolders.delete(i):openFolders.add(i);toggle(el)}
 else if(d.step!=null)location.hash=href(lessonNow,+d.step)
 else if(d.case){caseName=d.case;lessonScene()}
 else if(d.answer!=null){selection=+d.answer;practice()}
 else if(d.node){
 if(page=='Practice'&&exercise==1){selection='cfad'.indexOf(d.node);practice();return}
 if(sceneId=='journey'){
 let [label,,,explain]=currentProject.actors[d.node],related=currentProject.steps.filter(t=>t.route.includes(d.node))
 let resume=!paused;paused=true;replay(false)
 info(label,`<div class="zoom-view"><svg viewBox="-137 -160 274 300" width="100%" height="190">${el.querySelector('.art').innerHTML}</svg></div><p>${esc(explain)}</p><h3>Appears in</h3>${related.map(v=>`<a class="backlink" href="${storyURL(currentProject.index,currentProject.steps.indexOf(v))}">${esc(v.title)}</a>`).join('')}`)
 $('#info').onclose=()=>{if(resume&&$('#world')){paused=false;replay(false)}$('#info').onclose=null}
 return
 }
 if(sceneId=='custom'){info(entity(d.node,sceneId)[0],'<p>'+target[4]+'.</p><p>Plan for '+target[5]+'.</p>');return}
 let [label,,,role,link]=entity(d.node,sceneId)
 let stages=({c:['Click event','Fetch request','JSON parsing','DOM update'],a:['Request handler','Validation','Business rule','Repository'],g:['Receive request','Match path','Check policy','Forward'],d:['Parse query','Plan access','Read rows','Return results'],k:['Check key','Check expiry','Hit or miss'],q:['Accept event','Buffer','Deliver','Acknowledge']})[d.node]
 let resume=!paused
 paused=true;replay(false)
 const item=el.querySelector('.art').innerHTML
 info(label,`<div class="zoom-view"><svg viewBox="-137 -160 274 300" width="100%" height="190">${item}</svg></div><p>${esc(role)}</p>${stages&&!sceneId.startsWith('study-')?'<ol class="inside">'+stages.map(t=>'<li>'+t+'</li>').join('')+'</ol>':''}<a class="backlink" href="#/${link}">See ${lessons.find(l=>l.id==link.split('/')[0]).name}</a>`)
 $('#info').onclose=()=>{if(resume&&$('#world')){paused=false;replay(false)}$('#info').onclose=null}
 }
 else if(el.tagName=='A'){actions.close();document.body.classList.remove('drawer')}
 else if(el.tagName=='DIALOG'&&e.target==el&&e.clientX<el.getBoundingClientRect().left)el.close()
})
window.addEventListener('keydown',e=>{
 let k=e.key
 if($('#search').open){
 let links=[...document.querySelectorAll('.results a')]
 if(['ArrowDown','ArrowUp','Enter'].includes(k)&&links.length&&e.target.tagName=='INPUT'){
 e.preventDefault()
 if(k=='Enter')return links[option].click()
 links[option].classList.remove('chosen')
 option=(option+(k=='ArrowDown'?1:-1)+links.length)%links.length
 links[option].classList.add('chosen');links[option].scrollIntoView({block:'nearest'})
 }
 return
 }
 if($('#info').open||e.target.matches('input,textarea,select'))return
 if(k=='Escape'){document.body.classList.remove('drawer');if($('.expanded'))expand();return}
 if((e.ctrlKey||e.metaKey)&&k.toLowerCase()=='k'){e.preventDefault();search();return}
 if(e.ctrlKey||e.altKey||e.metaKey||!$('#world'))return
 if(e.target.closest('[data-node]')&&['Enter',' '].includes(k)){e.preventDefault();e.target.closest('[data-node]').dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
 if(k=='ArrowRight'||k=='ArrowLeft'){e.preventDefault();stepBy(k=='ArrowRight'?1:-1)}
 if(k=='r'||k=='R')replay()
 if(k==' '&&!e.target.closest('a')&&(!e.target.closest('button')||e.target.closest('.transport,.actions,.markers'))){e.preventDefault();actions.pause()}
})
window.addEventListener('hashchange',navigate)
if(reduce)paused=true
navigate()

