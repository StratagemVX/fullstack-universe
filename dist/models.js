
const models=`
ADD,Decode,ALU,Register|File,Disk,Buffer,RAM|Launch,Kernel,Process,Pages|Thread A,Lock,Counter,Thread B|Task A,Timer,Kernel,Task B|Path,Kernel,File,Handle|Bits,Weights,Sum,Unsigned|Reference,Heap,GC,Free space
Device,Router,ISP,Server|Device,NAT,Mapping,Internet|Client,IP pair,Port pair,Socket|Segment,Buffer,Reorder,Stream|Sender,Packet,Network,Receiver|Browser,Loopback,Port,Dev server|Clients,Listener,Handler,Replies|Tab,Browser,Renderer,Display
Button,Role,Focus,Action|Selector,Cascade,Priority,Style|Content,Padding,Border,Box|Row,Basis,Grow,Items|Grid,Gaps,Tracks,Cells|Viewport,Query,Rules,Layout|Label,For ID,Input,Name|Trigger,Dialog,Close,Focus
Source,Parser,Engine,Value|main,load,parse,Return|Stack,Promise,Microtask,Timer|Pending,Resolve,Queue,Callback|Function,Await,Promise,Resume|Factory,Scope,Closure,Count|String,DOM,Layout,Paint|Source,Types,Checker,Report
Origin,Scope,Policy,Request|Page,Origin,Local key,Reload|Window,Tab,Session,Value|Draft,Store,Txn,Record|Fetch,Worker,Cache,Response|Link,History,Router,View|Viewport,Image,Loader,Paint|Main,Message,Worker,Result
Parent,Props,Child,View|Click,Queue,Updater,Render|Props,Cleanup,Effect,Listener|Rows,Keys,Reconcile,DOM|Provider,Context,Consumer,Render|Action,Reducer,Store,View|Store,Selector,Compare,Render|URL,Router,Params,Component
Shell,Script,Render,DOM|Browser,Server,HTML,Paint|Source,Build,HTML,CDN|Request,Cache,Rebuild,Page|HTML,Bundle,Hydrate,Events|Data,Server,Payload,Client|URL,Layout,Route,Page|Editor,Import,Chunk,Render
Request,Runtime,File IO,Callback|Browser,Web host,File,Bytes|Request,Session,Policy,401|Request,Router,ID,Service|Values,Model,Rules,Loan|Config,Check,Startup,Status|Upload,Buffer,Stream,Object|Caller,Tasks,Join,Result
Client,XML,Service,Envelope|Client,Upgrade,Socket,Peer|Browser,Stream,Server,Event|Partner,Gateway,Scope,Price|Service,Identity,Policy,Records|Book,Encoder,Wire,Decoder|Fields,Schema,Binary,Message|Caller,Stub,Channel,Service
Action,Method,Handler,Record|URL,Query,Filter,Rows|Rows,Price,ID,Order|Body,Parser,Schema,Handler|Route,Schema,OpenAPI,Client|Spec,UI,Request,Example|Old API,Notice,Migration,Retire|Failure,Handler,Log,Response
Insert,Key,Unique,Reject|Loan,Book ID,Lookup,Reject|Books,Author ID,Author,Address|Row,Rule,Check,Reject|Call,Procedure,SQL,Result|Caller,Pool,Wait,Slot|List,ORM,Query,Authors|Schema,Column,Backfill,Enforce
Reader,Snapshot,Versions,Row|Query,Secondary,Primary,Row|Profile,Document,Address,Result|Key,TTL,Expiry,Miss|Term,Index,IDs,Documents|Query,Vector,Nearest,Matches|Upload,Key,Store,Bytes|Loan,Keys,Join,Rows
Transfer,Log,Commit,Recovery|Writer,Primary,Log,Replica|User ID,Hash,Router,Shard|Filter,Planner,Month,Rows|Client,Node A,Split,Node B|SQL,Estimate,Plan,Actual|Primary,Monitor,Elect,Replica|Snapshot,Logs,Restore,Verify
Signup,Validate,Unique,Account|Password,Salt,Hash,Storage|Token,Signature,Claims,Decision|Client,Refresh,Issuer,Access|Client,Consent,Scope,Resource|Browser,Provider,ID token,Session|Password,Factor,Verify,Session|Member,Role,Branch,Decision
Script,Origin,Headers,Browser|Form,Token,Check,Reject|Values,Binding,Query,Rows|Text,Text node,DOM,Screen|Backup,Key,Encrypt,Storage|Service,Identity,Vault,Runtime|Caller,Identity,Policy,Resource|Actor,Action,Outcome,Audit log
Fixture,Function,Result,Assert|Clock,Stub,Test,Assert|Browser,Reserve,Reload,Assert|Props,Mount,Button,Assert|Request,API,Response,Schema|Consumer,Contract,Provider,Report|Bug,Fixture,Replay,Assert|Tests,Counter,Lines,Coverage
Model,Load,Service,Latency|Demand,Capacity,Queue,Delay|Burst,Buffer,Scale,Drain|Time,Runtime,Memory,Trend|Fixture,Write,Rollback,Count|Keyboard,Focus,Control,Action|Reader,Policy,Deny,Verify|Client,Stub,Response,Assert
Shell,Directory,Resolve,Path|Input,Pipe,Count,Output|Manifest,Lockfile,Install,Modules|Source,Imports,Bundler,Files|Edits,Index,Commit,History|Commit,Branch,Pointer,HEAD|Branch,Diff,Review,Merge|Push,Workflow,Runner,Job
Source,Build,Layers,Image|Image,Runtime,Process,Layer|Container,Mount,Volume,Restart|Compose,Network,Web,Database|Tag,Digest,Registry,Image|Scheduler,Node,Pod,Containers|IP,Service,Selector,Pod|Demand,Metric,Control,Replicas
Request,EC2,API,S3|App,Identity,Blob,Files|Request,Cloud Run,Instance,Response|Upload,Event,Function,Thumbnail|Service,Subnet,Policy,Database|Client,Nginx,Route,Upstream|Client,Balancer,Server A,Server B|Hostname,Alias,DNS,Address
Config,Diff,Review,Apply|Config,State,Plan,Changes|Build,Staging,Tests,Approval|Hostname,Cert,Expiry,Decision|Traffic,Router,Blue,Green|Release,Pool,Old,New|Schema,Drop,Rollback,Failure|Request,Flag,Old UI,New UI
Change,Build,App,Release|Module,Interface,Module B,Result|Traffic,Gateway,Checkout,Replicas|Input,Controller,Model,View|Driver,Interface,Use case,Domain|App,Port,Adapter,Mail|Sales,Order,Translate,Shipping|Caller,Proxy,Policy,Service
Order,Event,Bus,Listener|Command,Write,Project,Read|Events,Replay,State,Balance|Reserve,Charge,Failure,Release|Begin,Prepare,Vote,Abort|Call,Breaker,Open,Probe|Event,Topic,Billing,Shipping|Order,Outbox,Relay,Topic
Service,Context,Log,Store|Request,ID,Logs,Trace|Call,Span,Collector,Backend|Counter,Scrape,Series,Rate|Metrics,Query,Panel,Operator|Samples,Sort,Rank,P95|CPU,Profile,Function,Cost|Exception,Stack,Group,Issue
Requests,Window,Count,Rate|Request,Trip 1,Trip 2,Total|Requests,Success,Ratio,Target|Target,Window,Budget,Misses|Probe,Ready,Router,Pool|Traffic,Router,Zone A,Zone B|Alert,Owner,Mitigate,Verify|Usage,Hours,Rate,Cost
Prompt,Tokens,Limit,Budget|Text,Encoder,Vector,Index|Manual,Headings,Chunks,Index|Question,Retrieve,Model,Answer|Prompt,Model,Stream,Display|Thread,Select,Context,Model|Dataset,Model,Compare,Score|Query,Policy,Cache,Answer
HTML,CSS,Layout,Paint|Code,Bundle,Limit,Report|Keys,Timer,Pause,Search|Search,New query,Cancel,Render|Readers,Key,One read,Cache|Producer,Queue,Consumer,Feedback|Demand,Rate,Instances,Headroom|Backup,Incident,Restore,Verify`.trim().split('\n').flatMap(row=>row.split('|'))
catalogue.forEach((l,i)=>{
 const names=models[i].split(',')
 l.labels=names
 const parallel=['Load balancing','Blue-green releases','Rolling updates','Feature flags','Pub and sub','High availability'].includes(l.name)
 const [a,b,c,d]=names
 const notes=[l.input,`${a} → ${b}`,`${b} → ${c}`,l.out,`${c} → ${d}`,l.alt[0],l.out]
 l.steps.forEach((s,j)=>{
 s.change=notes[j]
 if(j==1){s.title=`${a} → ${b}`;s.body=`Start with “${l.input}”. Follow the first two parts of the model, ${a} and ${b}.`;s.tip=`Next, consider the role of ${c} in ${l.name.toLowerCase()}.`}
 if(j==3)s.route=parallel?'g>a+g>t':'a>t'
 if(j==4)s.route=parallel?'a<g+t<g':'t<a a<g'
 if(j==5){s.route='';s.tag=l.alt[1]+' → '+l.alt[2]}
 if(j==6)s.route=parallel?'c>g g>a+g>t a<g+t<g g<c':'c>g g>a a>t'
 })
 l.parallel=parallel
})

