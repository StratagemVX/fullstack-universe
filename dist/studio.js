
const projects=`E-commerce|Cart|Stock|Orders|Reserve stock before confirming a purchase|overselling the last unit
Food delivery|Order|Kitchen|Courier|Update the delivery estimate after pickup|a delayed location update
Ride booking|Rider|Matcher|Driver|Assign the nearest available driver|two riders booking one driver
Chat|Chat UI|Socket|Inbox|Deliver messages after reconnect|duplicate messages
Social feed|Feed|Ranking|Posts|Order posts using a stable cursor|repeated feed entries
Video streaming|Player|Manifest|Segments|Switch bitrate as bandwidth changes|a missing segment
Learning platform|Student|Course|Progress|Resume a lesson on another device|lost progress
Bank simulator|Account|Transfer|Ledger|Commit a debit and credit atomically|a repeated transfer
Hospital portal|Clinician|Policy|Records|Check permission before showing a record|an expired session
Git hosting|Git|Review|Build|Run checks on a proposed commit|a failed build
Cloud drive|Files|Upload|Objects|Resume a multipart file upload|an interrupted upload
AI assistant|Chat|Retrieval|Model|Stream an answer with supporting sources|irrelevant passages
Smart campus|Student|Enrolment|Roster|Enrol a student in an open course|the final seat being taken
URL shortener|Link|Redirect|Mappings|Resolve a short key to its destination|a key collision
Ticket booking|Seats|Hold|Tickets|Expire an unpaid seat hold|two competing checkouts
News publishing|Editor|Publish|Articles|Publish a corrected article|a stale headline
Weather dashboard|Forecast|Collector|Readings|Show the latest reading with a timestamp|a sensor going offline
Document editor|Editor|Sync|History|Merge edits from two participants|conflicting revisions
Music streaming|Listener|Playlist|Tracks|Resume playback from a saved position|an unavailable track
Warehouse|Scanner|Inventory|Stock|Apply a barcode scan once|a duplicate scan
Appointment planner|Calendar|Scheduler|Bookings|Reserve an appointment across time zones|an overlapping booking
Expense tracker|Receipt|Parser|Expenses|Confirm a parsed receipt before saving|an invalid amount
Image gallery|Gallery|Resize|Photos|Generate thumbnails in the background|a failed resize
Notifications|Alerts|Dispatch|Inbox|Deliver an alert to each subscriber|a retry after delivery
Search engine|Search|Ranker|Index|Rank results for a typed query|an out-of-date index`.split('\n').map(x=>x.split('|'))
const components=['Browser','Frontend','Gateway','Backend','Cache','Database','Queue','Worker','Storage','Web host','Session','Replica']
const ids='cfgakdqwoesl'
let scores=read('scores',{}),builds=read('builds',{}),picked=[],target,activeQuiz,questionIndex=0
function record(k){scores[k]=true;save('scores',scores)}
function question(l,n){
 let [ask,good,...wrong]=l.questions[n],choices=[...wrong];choices.splice((l.index*7+n+1)%3,0,good)
 activeQuiz={l,n,good,choices}
 return `<section class="quiz"><b>${esc(ask)}</b><div class="choices">${choices.map((c,i)=>`<button data-pick="${i}">${esc(c)}</button>`).join('')}</div><p role="status"></p></section>`
}
function testAnswer(i){
 const {l,n,good,choices}=activeQuiz,ok=choices[i]===good
 if(ok){record(l.id+n);if($('#solved'))$('#solved').innerText=Object.keys(scores).filter(k=>k.startsWith('study-')).length;if(page=='Learn'&&n===2){done.add(l.id);save('completed',[...done]);sidebar()}}
 $('.quiz p').innerText=ok?'Correct. '+l.why:'Try again. '+(n===1?l.input:l.name)
 $('.quiz button[data-pick="'+i+'"]').className=ok?'chosen':'danger'
}
const toolsList=[['studio','Engineering labs','Run code, trace requests, simulate failures and build a system.','terminal'],['projects','Project blueprints','Design and test 25 applications at different scales.','layers'],['interview','Interview & assessment','Explain an outcome and test your understanding.','clipboard-list']]
function studio(){
 const mode=path[1],num=Math.max(0,parseInt(path[2])-1||0)
 if(!mode)return catalog('Engineering labs','Choose a hands-on activity. These simulations run locally in your browser.',[
 ['fetch','Click to render','Trace a product lookup from a click to a screen update.','mouse-pointer-2'],['database','Search 10,00,000 records','Compare a scan, an index and a cache hit.','database'],['code','Code & trace','Edit an input and follow the executed JavaScript.','code-xml'],['terminal','Terminal','Practise Git, npm, Docker and Linux commands.','terminal'],['debug','Debug a system','Find a failure and restore service.','bug'],['play','Architecture playground','Arrange a path, then send a request.','network'],['scale','Traffic simulator','Grow a system from one user to ten million.','activity']].map(([a,b,c,d])=>card('studio/'+a+'/1',d,'Lab',b,c)))
 if(mode=='database')databaseLab()
 else if(mode=='fetch')fetchLab()
 else if(mode=='terminal')terminal(num)
 else if(mode=='debug')debugLab(num)
 else if(mode=='code')codeLab(num)
 else if(mode=='scale')scaleLab(0)
 else builder()
}
function projectIndex(){
 if(!path[1])return catalog('Project blueprints','Choose a project to follow its full request, handle a failure and test your design.',projects.map(([name,a,b,c,task],i)=>card('projects/'+(i+1),'layers',builds[i]?'Challenge solved':journeys[i].steps.length+' steps',name,task)))
 const p=journeys[Number(path[1])-1]||journeys[0]
 if(path[2]=='challenge')return builder(projects[p.index])
 viewStory(p,Math.min(p.steps.length-1,Math.max(0,(parseInt(path[2])||1)-1)))
}
function routeOf(keys){return [...keys].slice(1).map((k,i)=>keys[i]+'>'+k).concat([...keys].slice(1).map((k,i)=>k+'<'+keys[i]).reverse()).join(' ')}
function builder(project){
 target=project;picked=[]
 const [name,a,b,c,task,risk]=project||['Architecture playground']
 const palette=project?[a,b,c,'Gateway','Queue','Cache']:components
 lab(name,task||'Choose components in order, then run the request.',`<h2>${project?'Build the application':'Build a path'}</h2><p>${project?`Connect ${a} through a Gateway to ${b}, then ${c}. Plan for ${risk}.`:'Choose up to six different components. Drag them to the board or select them below.'}</p><div class="palette">${palette.map((k,i)=>`<button draggable="true" data-add="${i}" class="raised">${k}</button>`).join('')}</div><p class="sequence"></p><div class="actions"><button data-lab="pop">Undo</button><button data-lab="run" class="chosen">Run request</button></div><div id="result" role="status"></div>${project?`<a href="#/studio/scale/1" class="backlink">Model traffic growth</a><a class="backlink" href="#/projects/${projects.indexOf(project)+1}">Review walkthrough</a>`:''}`)
 document.querySelectorAll('[draggable]').forEach(el=>el.ondragstart=e=>e.dataTransfer.setData('text/plain',el.dataset.add))
 $('.board').ondragover=e=>e.preventDefault()
 $('.board').ondrop=e=>{e.preventDefault();let i=Number(e.dataTransfer.getData('text/plain'));if(palette[i])addPart(i)}
 updateBuilder()
}
function addPart(i){if(!picked.includes(i)&&picked.length<6)picked.push(i);updateBuilder()}
function updateBuilder(run=false){
 let labels=target?[...target.slice(1,4),'Gateway','Queue','Cache']:components
 let list=picked.map(i=>labels[i]),nodes=picked.map(i=>(target?'catgqk':ids)[i]).join('')
 $('.sequence').innerText=list.join(' → ')||'Add the first component.'
 let msg='',bad=-1
 if(run){
 if(nodes.length<2)msg='Connect at least two components.'
 else if(target&&nodes!=='cgat')msg='Check the order. Start at '+target[1]+' and route through the gateway.'
 else if(!target){
 for(let j=0;j<nodes.length-1;j++){
 if(!({c:'fegs',f:'egas',e:'gaoc',g:'ayfs',a:'dkqoswl',q:'w',w:'adkoq',k:'d',d:'l',l:'',o:'',s:'ad'}[nodes[j]]||'').includes(nodes[j+1])){bad=j;break}
 }
 if(bad>=0)msg=`In this model, ${list[bad]} cannot call ${list[bad+1]} directly. Use a service boundary or undo the last hop.`
 }
 if(!msg){msg='Round trip complete. '+(target?'Now test the failure case below.':'This path follows the connection rules of this simulator.')}
 }
 const valid=run&&msg.startsWith('Round')
 $('#result').innerHTML=`<p>${esc(msg)}</p>`+(valid&&target?`<p>How would you handle ${target[5]}?</p>${[fixes[projects.indexOf(target)],'Ignore the failure and return success','Retry forever without checking state'].sort((a,b)=>a.length-b.length).map(x=>`<button class="raised" data-fix="${x==fixes[projects.indexOf(target)]}">${x}</button>`).join('')}`:'')
 if(!nodes){activeStep={route:'',title:'Empty canvas',tag:'Add a component'};sceneId='builder';$('#nodes').innerHTML='';$('#paths').innerHTML='';$('#notes').innerHTML='';$('#traffic').innerHTML='';$('.hud').innerHTML='';$('.trace').innerHTML='';$('.snippet')?.remove();cancelAnimationFrame(raf);events=[];syncPlay();return}
 draw({title:'Custom path',nodes,tag:valid?'Request and reply':list.join(' → '),route:valid?routeOf(nodes):'',idle:[...nodes].slice(1).map((k,i)=>nodes[i]+k),coords:pathLayout(nodes)},target?'custom':'builder',[['Components',nodes.length],['State',valid?'Running':run?'Check path':'Editing']])
}
const fixes=['Reserve stock in one transaction','Show last known time and refresh','Claim the driver atomically','Deduplicate by message ID','Use a unique cursor tie-breaker','Try a lower bitrate or alternate origin','Persist the last confirmed step','Reuse a transfer key','Require sign-in again','Block the merge until checks pass','Resume verified chunks','Check source relevance before answering','Commit only if capacity remains','Generate a new unused key','Use an expiring atomic hold','Purge the cached page','Show the last timestamp and mark stale','Merge against a common version','Skip with an availability notice','Deduplicate the scan ID','Enforce non-overlapping reservations','Validate before saving','Queue a bounded retry','Remember each delivery ID','Refresh the affected index entry']
function pathLayout(nodes){
 if(nodes.length<5)return nodes.length==1?layouts.c:nodes.length==2?layouts.two:nodes.length==3?layouts.three:layouts.four
 return [[122,112,.66],[367,91,.68],[629,99,.68],[631,295,.68],[376,294,.68],[116,301,.68]]
}
function interview(){
 const index=Math.max(0,(parseInt(path[1])||1)-1)%648,l=catalogue[Math.floor(index/3)%catalogue.length]||catalogue[0],n=index%3<0?0:index%3,count=catalogue.length*3
 $('main').className='index'
 $('main').innerHTML=`<section class="exam panel"><h3>Assessment · ${index+1} / ${count}</h3><h1>${l.name}</h1><p>${esc([l.input,l.out,l.why][n])}</p>${question(l,n)}<a class="backlink" href="#/${l.id}/1">Study this lesson</a><p><span id="solved">${Object.keys(scores).filter(k=>k.startsWith('study-')).length}</span> questions solved on this device</p><div class="actions"><button data-lab="random">Shuffle</button><a class="raised chosen" href="#/interview/${(index+1)%count+1}">Next question</a></div></section>`
}
const scales=[['1','ca','Local prototype'],['100','cad','Dedicated storage'],['1,000','cgad','Gateway routing'],['10,000','cgayd','Balance two servers'],['1,00,000','cgakd','Cache popular reads'],['10,00,000','cgaqw','Queue background work'],['1,00,00,000','cgaydl','Regional replicas']]
function scaleLab(i){
 let [users,nodes,title]=scales[i]
 lab('Traffic simulator','Illustrative workloads. Real capacity depends on request cost and measured demand.',`<h2>${title}</h2><p>${users} simulated user${i?'s':''}</p><input aria-label="Traffic level" type="range" min="0" max="6" value="${i}"><p>${['Run both layers locally.','Share durable state across sessions.','Route calls to the API process.','Distribute requests among healthy instances.','Avoid repeated reads on popular keys.','Return an acknowledgement before slow processing.','Route reads near users and account for stale replicas.'][i]}</p><p>Each view isolates the part that changes. The model assumes one request per user every ten seconds.</p>`)
 $('.lab-guide input').onchange=e=>{scaleLab(+e.target.value);$('.lab-guide input').focus()}
 const route=['c>a a<c','c>a a>d d<a a<c','c>g g>a a>d d<a a<g g<c','c>g g>a+g>y a>d y>d','c>g g>a a>k k<a a<g g<c','c>g g>a a~q a<g g<c q~w','c>g g>a+g>y a>d+y>l'][i]
 draw({nodes,title,route,tag:title,coords:i==3||i==6?[[75,200,.63],[226,200,.68],[400,93,.72],[400,299,.72],[638,i==3?200:95,.72],[638,284,.72]]:undefined,idle:i==4?['ad']:[]},'scaling',[['Users',users],['Requests/s',10**(i-1)]])
}
const failures=[
 ['Database offline','Queries time out','Promote a healthy replica','Check the new primary accepts reads','ad','a>d d!a','a>l l<a'],
 ['Backend timeout','The page is waiting','Use a bounded retry after recovery','A repeatable GET returns on time','ca','c>a','c>a a<c'],
 ['Cache miss','No cached value','Fetch and refill','A later read can use the saved copy','akd','a>k k<a','a>d d<a a>k'],
 ['Expired session','401 response','Sign in again','New session accepted','cs','c>s s!c','c>s s<c'],
 ['Invalid input','422 response','Correct the field','Handler accepts the validated data','ch','c>h h!c','c>h h<c'],
 ['Network disconnected','No server reply','Restore connectivity','Retry the pending read','cg','','c>g g<c'],
 ['Server overload','Requests exceed capacity','Distribute across replicas','Two instances share work','ga','g>a a!g','g>a+g>y'],
 ['Queue backlog','Jobs arrive too quickly','Add a consumer','Both workers process jobs','qw','q~w','q~w+q~r'],
 ['Release failure','Canary errors rise','Roll back the release','Stable service restored','gj','g>j j!g','g>a a<g'],
 ['Pool exhausted','All connections busy','Release idle connections','A waiting query obtains a slot','ad','a>d d!a','a>d d<a']]
function selector(items,i,mode){
 return `<select aria-label="Choose exercise" onchange="location.hash='#/studio/${mode}/'+this.value">${items.map((a,j)=>`<option value="${j+1}" ${j==i?'selected':''}>${j+1}. ${esc(a)}</option>`).join('')}</select>`
}
function debugLab(i,chosen=-1){
 i%=50
 const j=i%10,[name,desc,fix,result,nodes,before,after]=failures[j],system=projects[Math.floor(i/10)][0],ok=chosen==j
 lab(system+' · '+name,'Observe the failure and choose a recovery action.',selector(Array.from({length:50},(_,n)=>projects[Math.floor(n/10)][0]+' · '+failures[n%10][0]),i,'debug')+`<h2>${desc}</h2><p>${ok?result:chosen>=0?'That change does not address this symptom. Try again.':'Which change addresses this problem?'}</p><div class="choices">${[j,(j+2)%10,(j+7)%10].sort().map(n=>`<button data-repair="${n}" class="${chosen==n?ok?'chosen':'danger':''}">${failures[n][2]}</button>`).join('')}</div><button class="raised" data-lab="reset">Reset simulation</button>`)
 if(ok)record('debug'+i)
 draw({title:name,nodes:ok?[...new Set(nodes+after.replace(/[^a-z]/g,''))].join(''):nodes,route:ok?after:before,tag:ok?result:desc},'repair',[['State',ok?'Recovered':'Incident'],['Service',system]])
}


const commands=[
 ['pwd','Print the working directory','/app/','cf'],['ls','List the project files','src  package.json  README.md','cf'],['git init','Initialize version control','Initialized repository','cv'],['git status','Inspect the working tree','On branch main · working tree clean','cv'],['git add src','Stage the source folder','Source staged','cv'],['git commit -m "update"','Commit staged changes with message update','Snapshot saved','cv'],['git branch','List local branches','* main','cv'],['git switch -c feature','Start a feature branch','Switched to feature','cv'],['git log --oneline','Show compact history','7ac0abc update','cv'],['npm install','Install dependencies','Installed project dependencies','cj'],['npm ci','Install locked dependencies','Clean dependency installation complete','cj'],['npm run dev','Launch the dev server','Listening at localhost:3000','ca'],['npm test','Run the test suite','Test suite passed','cx'],['npm run build','Create production assets','Built dist/index.html','cj'],['docker build -t my-app .','Build a container image named my-app','Image my-app built','cj'],['docker compose up','Start the service stack','Web and database running','cad'],['docker compose ps','List services','web running · db running','cad'],['docker compose logs','Read service logs','GET /health 200','cga'],['docker compose down','Stop the service stack','Services stopped','cj'],['curl http://localhost:3000/health','Check local health','200 OK','cga']]
function terminal(i){
 i%=100
 let project=projects[Math.floor(i/20)][0]
 lab('Terminal practice','Local command simulator. Each exercise starts from an independent project snapshot.',selector(Array.from({length:100},(_,n)=>projects[Math.floor(n/20)][0]+' · '+commands[n%20][1]),i,'terminal')+`<h2>${commands[i%20][1]}</h2><p>${project} · Step ${i%20+1} of 20</p><form><input aria-label="Command" autocomplete="off" placeholder="$ Enter command"><button class="raised chosen">Execute</button></form><details><summary>Show command</summary><code>${commands[i%20][0]}</code></details><pre role="status">$ Ready</pre><a class="backlink" href="#/studio/terminal/${(i+1)%100+1}">Next exercise</a>`)
 const run=cmd=>{
 let match=commands.find(([k])=>k===cmd),ok=match===commands[i%20],nodes=match?.[3]||'c'
 if(ok)record('terminal'+i)
 $('.lab-guide pre').innerText=cmd?'$ '+cmd+'\n'+(match?match[2]+(cmd=='pwd'?project.toLowerCase().replaceAll(' ','-'):'')+'\n'+(ok?'✓ Task complete':'Valid command. Try the requested task.'):'Unsupported command. Check the hint.'):'$ Ready'
 draw({nodes,title:project,tag:match?.[0]||project,route:routeOf(nodes)},'shell',[['Mode','Simulated'],['Solved',Object.keys(scores).filter(k=>k.startsWith('terminal')).length+'/100']])
 }
 run('');$('.lab-guide form').onsubmit=e=>{e.preventDefault();run($('.lab-guide input').value.trim())}
}
const computations=[
 ['Stock check','available',n=>n>0,'n > 0',3,'cad'],
 ['Pagination','pages',n=>Math.ceil(n/10),'Math.ceil(n / 10)',21,'cad'],
 ['Remaining tokens','tokens',n=>Math.max(0,10-n),'Math.max(0, 10 - n)',6,'cg'],
 ['Cache reads','misses',n=>n-Math.floor(n*.9),'n - Math.floor(n * 0.9)',100,'cak'],
 ['Parallel calls','milliseconds',n=>Math.max(35,n),'Math.max(35, n)',20,'cga'],
 ['Serial calls','milliseconds',n=>35+n,'35 + n',20,'cga'],
 ['Worker capacity','jobs/s',n=>n*25,'n * 25',4,'cqw'],
 ['Database shards','shard',n=>n%4,'n % 4',10,'cad'],
 ['Form validation','allowed',n=>n>=1&&n<=3,'n >= 1 && n <= 3',4,'cfh'],
 ['Fleet size','instances',n=>Math.ceil(n/300),'Math.ceil(n / 300)',901,'cga']]
let codeState
function codeLab(i){
 i%=100
 let [title,key,fn,expr,base,nodes]=computations[i%10],n=base+Math.floor(i/10),expected=fn(n)
 lab(title,'Change the input and trace each line of this JavaScript model.',selector(Array.from({length:100},(_,j)=>computations[j%10][0]+' · '+(computations[j%10][4]+Math.floor(j/10))),i,'code')+`<h2>Predict the output</h2><p>Find ${key} for n = ${n}. Enter your prediction and step through the calculation.</p><label>Input n<input type="number" min="0" max="10000000" step="1" value="${n}" id="number"></label><label>Prediction<input id="guess" placeholder="Number or boolean"></label><pre><span>const n = ${n}</span>
<span>const result = ${esc(expr)}</span>
<span>return result</span></pre><div class="actions"><button data-lab="clear">Reset</button><button data-lab="line" class="chosen">Step through</button></div><p id="output" role="status"></p><a class="backlink" href="#/studio/code/${(i+1)%100+1}">Next lab</a>`)
 codeState={i,n,nodes,fn,title,key,step:-1}
 $('#number').oninput=()=>{codeState.step=-1;$('.lab-guide pre span').textContent='const n = '+$('#number').value;$('#output').textContent='';$('.lab-guide pre .line')?.classList.remove('line')}
 draw({title,nodes,route:'',tag:expr},'code',[['Input',n],['Result','—']])
}
function line(){
 let state=codeState,{i,nodes,fn,title,key}=state,n=$('#number').valueAsNumber
 if(!$('#number').value||!$('#number').checkValidity()){ $('#output').innerText='Use a whole number from 0 to 10000000.';return }
 let j=state.step=(state.step+1)%3
 if(j==1)state.result=fn(n)
 let correct=String(state.result)==$('#guess').value.trim().toLowerCase()
 document.querySelectorAll('.lab-guide pre span').forEach((el,i)=>el.classList.toggle('line',i===j))
 let msg=j==0?'Input stored':j==1?'Expression evaluated':key+' = '+state.result
 $('#output').innerText=msg+(j==2?(correct?' · Correct':' · Compare with your prediction'):'')
 if(j==2&&correct&&n==state.n)record('code'+i)
 let route=routeOf(nodes).split(' ')
 draw({title,nodes,route:j==0?'':(j==1?route.slice(0,nodes.length-1):route.slice(nodes.length-1)).join(' '),tag:msg},'code',[['Line',j+1],['Result',j==2?state.result:'—']])
}
function inspectPacket(){
 paused=true;replay(false)
 let s=activeStep,leg=s.route.split(' ')[Math.max(0,activeLeg)]||'',r=leg.split('+')[0],j=sceneId=='request-journey',status=s.values?.[1]
 let details=j?(status=='404'?'GET /v1/books/99':'GET /v1/books/42'):''
 let sample=s.payload||(j?details+'\nAccept: application/json\n\n'+(status=='404'?'404 Not Found\n{"error":"Book not found"}':status=='200'?'200 OK\n{"id":42,"title":"The Odyssey"}':'Response pending'):'')
 info('Trace inspector',`<p>${esc(s.title)}</p><pre>${esc(s.tag)}\\n${esc(leg?leg.split('+').map(x=>entity(x[0],sceneId)[0]+' → '+entity(x[2],sceneId)[0]).join('\\n'):'No transfer in progress')}</pre>${sample?`<h3>Example data</h3><pre>${esc(sample)}</pre>`:''}<p>Playback paused. Close and press Play to resume.</p>`.replaceAll('\\n','\n'))
}
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-lab],[data-pick],[data-add],[data-repair],[data-fix],#traffic g')
 if(!el)return
 if(el.closest('#traffic'))return inspectPacket()
 let d=el.dataset,i=Number(path[2]||1)-1
 if(d.pick!=null)testAnswer(+d.pick)
 if(d.add!=null)addPart(+d.add)
 if(d.repair!=null)debugLab(i,+d.repair)
 if(d.fix!=null){
 if(d.fix=='true'){builds[projects.indexOf(target)]=true;save('builds',builds);$('#result').innerText='Correct. Project complete. '+fixes[projects.indexOf(target)]}
 else el.innerText='Try another recovery action'
 }
 if(d.lab=='run')updateBuilder(true)
 if(d.lab=='pop'){picked.pop();updateBuilder()}
 if(d.lab=='reset')debugLab(i)
 if(d.lab=='line')line()
 if(d.lab=='clear')codeLab(i)
 if(d.lab=='random')location.hash='#/interview/'+(1+Math.floor(Math.random()*catalogue.length*3))
 if(d.lab=='packet')inspectPacket()
})


function databaseLab(mode=0){
 lab('Find one book in 10,00,000 records','Compare a table scan, a balanced index and a warm cache for the same exact lookup.',`<h2>Book lookup</h2><p>The table contains IDs 1 through 10,00,000 in order. Try the last record, then a smaller ID.</p><label>Book ID<input type="number" id="bookId" min="1" max="1000000" value="1000000"></label><div class="choices">${['Scan table','Use B-tree index','Read cached result'].map((v,i)=>`<button data-db="${i}">${v}</button>`).join('')}</div><p id="dbExplanation"></p><p>Illustrative cost model with 100 rows per page, index fan-out 100, one millisecond per page and a 0.2 ms cache lookup. Actual timings depend on hardware and workload.</p>`)
 let cached
 function run(i){
 let id=$('#bookId').valueAsNumber
 if(!Number.isInteger(id)||id<1||id>1e6){$('#dbExplanation').innerText='Enter a whole ID between 1 and 1000000.';return}
 const hit=i===2&&cached===id,pages=hit?0:i?4:Math.ceil(id/100)
 let explanation=hit?'The previous result is in memory. The database stays idle. Expiry and invalidation keep cached data fresh.':i?(i==2?'Cache miss. ':'')+'Read the root, an internal page, a leaf and one data page. An index needs extra storage and updates on writes.':'Read sequentially until the first matching ID. No secondary index needs maintenance.'
 cached=id
 $('#dbExplanation').innerText=explanation
 document.querySelectorAll('[data-db]').forEach((b,k)=>b.classList.toggle('chosen',i==k))
 draw({nodes:'akid',title:'Book '+id,tag:'Book '+id+' · '+(hit?'HIT':i?'Indexed read':'Sequential scan'),route:hit?'a>k k<a':i?(i==2?'a>k k<a ':'')+'a>i i>d d<a a>k':'a>d d<a a>k',coords:[[106,204,.78],[365,80,.75],[365,313,.75],[630,188,.8]],idle:['ad','ai','id','ak']},'lookup',[['Rows examined',hit?0:i?1:id],['Pages',pages],['Model time',(pages+(i==2?.2:0)).toFixed(1)+' ms']])
 }
 document.querySelectorAll('[data-db]').forEach((b,i)=>b.onclick=()=>run(i))
 run(mode)
}
function fetchLab(){
 lab('Trace a product page','Run a local fetch simulation and follow the highlighted line from click to render.',`<h2>Product details</h2><label>Product ID<input id="product" type="number" value="42" min="1" max="999"></label><p>Product 42 exists. Use 99 for the missing state.</p><pre id="source"></pre><div class="actions"><button id="restart">Reset</button><button class="chosen" id="advance">Run next line</button></div><pre id="value"></pre><p>The server, database and network are simulated. Inspect a packet to see the current data.</p>`)
 const statements=['onClick(productId)','fetch("/api/products/" + id)','router.match("GET", path)','controller.read(id)','db.findById(id)','send(status, JSON.stringify(data))','await response.json()','render(data)']
 let lineNo=-1
 function frame(){
 let id=$('#product').valueAsNumber
 if(!Number.isInteger(id)||id<1||id>999){$('#value').innerText='Choose an integer from 1 to 999.';return}
 const ok=id===42,status=ok?200:404,value=ok?{id,name:'Laptop',price:55000,available:true}:{error:'Product not found'}
 const notes=['Loading…','GET /api/products/'+id,'GET /api/products/:id','Validated ID '+id,'SELECT … WHERE id = '+id,'HTTP '+status,JSON.stringify(value),ok?'Laptop · ₹55,000 · In stock':'Product not found']
 const routes=['c>f','f>g','g>h','h>a','a>d d<a',ok?'a<h h<g g<f':'a!h h!g g!f',ok?'f<c':'f!c','f<c']
 $('#source').innerHTML=statements.map((s,j)=>'<span class="'+(j==lineNo?'line':'')+'">'+esc(s)+'</span>').join('\\n'.replace('\\n','\n'))
 $('#value').innerText=notes[lineNo]||'Ready for click'
 $('#advance').innerText=lineNo==7?'Run again':'Run next line'
 draw({title:'Product request',nodes:'cfghad'.slice(0,Math.max(1,Math.min(6,lineNo+2))),idle:['cf','fg','gh','ha','ad'].slice(0,Math.max(0,lineNo+1)),route:routes[lineNo]||'',tag:notes[lineNo]||'Open product',coords:pathLayout('cfghad'),payload:lineNo>=5?JSON.stringify(value):'GET /api/products/'+id},'product',[['Line',lineNo+1],['Status',lineNo>=5?status:'—'],['DB reads',lineNo>=4?1:0]])
 }
 $('#restart').onclick=$('#product').oninput=()=>{lineNo=-1;frame()}
 $('#advance').onclick=()=>{lineNo=(lineNo+1)%8;frame()}
 frame()
}

