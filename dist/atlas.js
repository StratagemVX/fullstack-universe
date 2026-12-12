
const atlas=`
#Computer basics|User,OS,CPU,Memory
CPU instructions|ADD 7,5|12|The CPU decodes an instruction and adds the operands held in registers.
RAM and storage|Read 4 KB file|4 KB buffer|Storage keeps the file after shutdown. RAM holds the working copy while the program runs.
Processes|Launch two editors|Two address spaces|The OS isolates process memory so identical virtual addresses can refer to different physical pages.
Threads|Two threads increment a counter|Use a synchronized update|Threads share memory. An unprotected read followed by a write can lose another update.
Scheduling|Two ready tasks, 5 ms slice|Switch after a slice|A scheduler can share one core by saving one task’s execution state and restoring another.
File systems|Open /docs/readme|File descriptor|A process uses the handle returned by the OS to read the file without resolving its path again.
Binary and bytes|8 bits set to one|255 unsigned|Each bit contributes a power of two. The sum from 1 through 128 is 255.
Memory allocation|Release last object reference|Eligible for collection|A tracing garbage collector can reclaim unreachable objects during a later collection.
#Internet basics|Device,Router,ISP,Server
Internet routing|Visit a remote host|Packets forwarded|Each router consults its forwarding table for the next hop toward the destination.
Private and public IP|Home device goes online|Translated source address|A home NAT gateway maps an internal address and port to a public endpoint for return traffic.
Ports and sockets|Two clients use port 443|Two TCP connections|Each connection has its own combination of local and remote addresses and ports.
TCP delivery|Segments arrive 2 then 1|Ordered byte stream|TCP buffers out-of-order bytes until it can deliver a contiguous sequence.
UDP datagrams|One datagram is lost|Gap remains|UDP provides no automatic retransmission. The application decides whether late data is useful.
Localhost|Open localhost:3000|Local service|Loopback traffic stays on this device. Another phone’s localhost points to the phone.
Client and server|Three clients ask for one page|Three independent replies|One server can handle several connections while keeping request contexts separate.
Browser processes|A renderer stops responding|Other tabs may continue|Process isolation can contain a renderer failure while the browser process manages navigation.
#Layout and accessibility|HTML,Rules,Layout,Screen
Semantic HTML|Use a native button|Keyboard activation|A button supplies focus and activation behavior that a generic container lacks.
CSS cascade|Class vs element, equal origin and layer|Class wins|Specificity breaks the tie before source order for these normal declarations.
Box model|100px content + 10px padding each side|120px total|With content-box and no borders the horizontal padding adds to the declared width.
Flexbox|300px row, two equal flexible items|150px each|Equal grow factors divide space equally with zero bases, no gaps and no minimum constraints.
CSS Grid|320px, three equal tracks, two 10px gaps|100px tracks|Subtract gaps before dividing the remaining space among equal fractions.
Media queries|Viewport 390px, max-width 600px|Rule applies|A matching media query includes its declarations in the cascade at that viewport width.
Accessible forms|Label linked to email input|Named control|Matching the label’s for attribute to the input ID gives the field an accessible name.
Keyboard focus|Close a modal dialog|Focus returns to trigger|Restoring the previous focus position lets a keyboard user continue where they left off.
#JavaScript runtime|Script,Stack,Queue,Browser
JavaScript engine|Evaluate 2 + 3 * 4|14|The engine parses multiplication with higher precedence than addition before executing the expression.
Call stack|main calls load calls parse|parse returns first|Each call pushes a frame. Returning removes the most recent frame first.
Event loop|Timer and resolved Promise|Promise callback first|After synchronous work finishes the browser drains microtasks before the next timer task.
Promises|Resolve a pending Promise|Fulfilled|The stored value becomes available to then callbacks through a later microtask.
Async and await|Await a network response|Function suspends|Await yields control to the caller and schedules continuation after the promise settles.
Closures|Return a counter function|Count survives calls|The returned function retains access to its surrounding lexical environment.
DOM updates|Set heading.textContent|New heading text|The browser replaces child content with a text node and schedules necessary rendering work.
TypeScript|Pass a string to a number parameter|Type error|Static checks flag the mismatch during development. External JSON still needs runtime validation.
#Browser storage|Tab,Browser,Store,Origin
Cookies|Request matching the cookie scope|Cookie sent when eligible|Domain, path, security and SameSite rules affect whether a browser attaches a cookie.
Local storage|Reload a saved theme|Preference persists|Local storage holds strings by origin and normally survives a browser restart.
Session storage|Open a separate independent tab|Separate storage area|Session storage is scoped to the origin and top-level browsing context.
IndexedDB|Save an offline draft|Structured record|An asynchronous transaction stores the object under a key for later retrieval.
Service workers|Reopen a cached offline page|Local response|An active service worker can intercept a fetch and supply a previously cached response.
History API|Call pushState|URL changes in place|The app must update the view itself and handle popstate during history navigation.
Lazy loading|Image far below the fold|Fetch may be deferred|The browser can delay loading a noncritical image until the viewport approaches it.
Web workers|Send a large calculation to a worker|UI remains responsive|A separate worker runs computation and posts the result back to the main thread.
#React engineering|Event,State,React,DOM
Props|Parent passes title|Child receives title|Props carry values down the tree. A callback lets a child request a parent update.
State hooks|Two functional increments from 0|2|Each updater receives the previous queued result so both changes are applied.
Effect lifecycle|Subscription ID changes|Clean up then resubscribe|React runs the previous effect cleanup before setting up the changed effect.
Reconciliation|Reorder rows with stable keys|Row identity preserved|Stable sibling keys let React associate each row with its existing state during a reorder.
Context API|Provider theme changes|Consumers update|A changed provider value reaches subscribing descendants without passing props through every level.
Redux|Dispatch addBook|Reducer returns next state|An action describes the event and the reducer computes a new state without changing the original.
Zustand|Select cart.count only|Count changes trigger updates|A narrow selector lets unrelated store changes leave the selected value unchanged.
Client-side routing|Navigate to /books/42|Detail component renders|The router matches the URL and extracts 42 as a route parameter without a full document reload.
#Rendering strategies|Request,Router,Renderer,Page
CSR|Load a small HTML shell|JavaScript builds the view|Client rendering shifts initial view construction to the browser and depends on script delivery.
SSR|Open a personalized page|Server renders HTML|The server can use request-specific data before sending the initial document.
SSG|Build a documentation page|Reusable HTML file|Generating the page at build time avoids rendering it for every reader.
ISR|Cached page crosses its revalidation window|Regeneration becomes eligible|A later request can trigger background regeneration while a previous version is served.
Hydration|Load server-rendered markup|Interactive controls|Client code attaches behavior to matching markup. Differing initial data can cause a mismatch.
React Server Components|Read data in a server component|Serialized UI result|The component runs on the server and passes renderable data across the client boundary.
Next.js layouts|Navigate between sibling pages|Shared layout persists|Nested routes can reuse parent layout state while replacing their page content.
Code splitting|Open the editor on demand|Editor chunk loads|A dynamic import moves optional code out of the initial bundle.
#Server runtime|Client,Server,Runtime,Storage
Node.js runtime|Start a file read|Event loop continues|Asynchronous I/O allows other callbacks to run while the file operation completes.
Web server|Request a static image|Image bytes returned|A web server can serve files directly without invoking application business logic.
Middleware|Request lacks a required session|Early 401 response|A middleware check can finish the request before the controller runs.
Controllers|Parse /orders/17|Order ID 17|The controller converts HTTP inputs into a service call and maps its result to HTTP.
Models|Create a loan record|Typed loan data|A domain model groups related values and protects rules such as a due date after checkout.
Environment variables|Required database URL missing|Startup fails clearly|Validate required configuration before accepting requests and omit secret values from logs.
File uploads|Upload a large image|Streamed object|Streaming bounded chunks reduces peak memory compared with buffering the entire upload.
Concurrency|Two independent 30 ms reads|About 30 ms if overlapped|Concurrent waits can overlap when capacity allows. CPU-bound work needs a different strategy.
#API formats|Consumer,Gateway,Contract,Provider
SOAP|Submit an XML envelope|SOAP response or fault|The envelope separates optional metadata from the operation in the body.
WebSockets|Send chat messages both ways|Persistent duplex channel|Either peer can send a frame after the connection opens.
Server-sent events|Subscribe to order progress|Server events arrive|A text event stream lets a server push updates over a long-lived HTTP response.
Public and partner APIs|Partner requests restricted pricing|Check partner scope|A published interface can expose different operations to public and contracted clients.
Private APIs|Internal inventory lookup|Service identity checked|Restrict internal operations by identity and policy even inside a private network.
JSON and XML|Encode the same book title|Two wire formats|JSON represents objects and arrays while XML uses elements and attributes.
Protocol Buffers|Serialize a typed message|Tagged binary fields|Field numbers identify data on the wire and must remain stable across compatible changes.
gRPC|Call GetBook with a typed ID|Typed book response|Generated stubs encode a request and decode the server response using a shared service definition.
#API design|Client,Router,Handler,Records
CRUD|Change one title|Update operation|Create, read, update and delete describe data operations independent of the transport.
Query parameters|GET /books?lang=en|English subset|A query parameter can narrow a collection without creating a new item identifier.
Sorting|Sort by price then ID|Deterministic order|A unique secondary key prevents ambiguous ordering when prices tie.
Request bodies|POST a JSON reservation|Parsed fields|The server checks content type and validates each submitted field before processing.
OpenAPI|Describe GET /books/{id}|Machine-readable contract|The operation specifies path parameters, responses and schemas for clients and tests.
Swagger UI|Open a documented operation|Interactive request form|The interface builds a request form from an OpenAPI description and shows example responses.
API deprecation|Retire a version after migration|Old traffic reaches zero|Announce the replacement and track remaining callers before removing the old route.
Error handling|A downstream call fails|Stable error response|Translate internal exceptions into a useful public error and keep diagnostic details in protected logs.
#Relational design|App,SQL,Engine,Rows
Primary keys|Insert duplicate primary ID|Insert rejected|An enforced primary key uniquely identifies each row and disallows nulls.
Foreign keys|Insert a loan for a missing book|Reference rejected|An enforced foreign key requires a matching parent row for this non-null reference.
Normalization|Repeated author addresses|One author record|Separating author facts from book records avoids inconsistent updates to repeated data.
Constraints|Save quantity below one|Check fails|A database check constraint protects the invariant across different application entry points.
Stored procedures|Call a named database routine|Server-side execution|A procedure groups database work behind a callable interface with explicit parameters.
Connection pools|11 callers, 10 busy slots|One caller waits|A bounded pool reuses connections and queues excess demand until a slot is free.
ORM|Load 20 authors one query each after list|21 total queries|Batching related records can avoid a separate query for each row in the original result.
Migrations|Add a required field to existing rows|Backfill before enforcing|Introduce a compatible field, populate existing data and then enforce the final constraint.
#Storage engines|Client,Query,Engine,Disk
PostgreSQL|Read during an uncommitted edit|Earlier committed version|Under read committed isolation a statement sees a snapshot that excludes another transaction’s unfinished edit.
MySQL InnoDB|Lookup by secondary key|Follow primary key|A secondary index entry contains the primary key used to reach the full clustered record when needed.
MongoDB|Read a profile with embedded addresses|Single document read|Embedding bounded related data can avoid a separate lookup for each address.
Redis|Set a key with a 60 second TTL|Key expires|An expiring entry limits the lifetime of a cached value without manual removal.
Elasticsearch|Search for the term river|Matching document IDs|An inverted index maps analyzed terms to the documents containing them.
Vector databases|Query by an embedding|Nearest vectors|A similarity metric ranks stored representations. Approximate search can trade recall for speed.
Object storage|Write a cover under a unique key|Object available by key|Object stores keep complete byte objects with metadata instead of exposing database rows.
SQL vs NoSQL|Model shared authors and book loans|Relational joins fit|Choose a model using query shape, consistency needs and update patterns rather than product popularity.
#Distributed data|Writer,Primary,Replica,Reader
ACID properties|Crash during a transfer|Committed effects survive|Atomicity groups changes, consistency protects invariants, isolation controls interference and durability preserves commits.
Replication|Read immediately after asynchronous write|Older value possible|A replica may lag behind the primary until its change log catches up.
Sharding|Choose shard by user ID modulo 4|User 10 goes to shard 2|A shard key distributes records across independent owners but can concentrate hot users.
Partitioning|Query one month of dated records|Prune other months|A partition-aware plan can skip partitions outside the filter range.
CAP theorem|Network split between replicas|Choose consistency or availability during split|A partition can force a choice between returning a possibly stale result and refusing some requests.
Query optimization|Estimate differs from actual rows|Review the plan|Data skew or outdated statistics can lead the planner to choose an expensive join strategy.
Failover|Primary stops responding|Promote an eligible replica|Coordinate ownership before redirecting writes so two primaries cannot accept conflicting updates.
Backup and recovery|Restore a snapshot plus logs|Recover to a chosen point|Rehearse a restore and check the recovered records to measure actual recovery time.
#Identity|User,App,Identity,Policy
Registration|Register an existing email|Handle duplicate safely|A uniqueness constraint protects simultaneous signups. A neutral response can protect account privacy.
Password hashing|Save a new password|Salted password hash|A dedicated password hashing function with a unique salt lets the service verify later attempts without storing plaintext.
JWT verification|Present an expired token|Reject token|Check the signature with a trusted key and validate issuer, audience and expiry before trusting claims.
Refresh tokens|Access token expires|Renew or sign in|A valid refresh credential can obtain a new short-lived access token under the provider’s policy.
OAuth 2.0|Approve calendar read access|Scoped authorization|Delegated access lets a client read the approved resource without receiving the user’s password.
OpenID Connect|Sign in with an identity provider|Verified identity claims|The relying application validates an ID token issued for that client before establishing a session.
MFA|Password accepted, second factor pending|Sign-in incomplete|A second independent factor adds assurance before a session is issued.
RBAC and ABAC|Editor requests another branch’s record|Branch policy denies|A role grants editing capability while an attribute rule restricts the records in scope.
#Application safety|Browser,Boundary,Policy,Service
CORS|Cross-origin script requests a response|Browser checks allowed origin|CORS controls whether browser scripts can read cross-origin responses. The server must still authorize callers.
CSRF protection|State change lacks required token|Reject change|A server-validated token helps distinguish intended form submissions from unsolicited cross-site requests.
Bound SQL parameters|Save text containing punctuation|Text stored as data|A prepared statement keeps the query structure separate from supplied values.
Safe HTML rendering|Display user-supplied markup as text|Literal characters|A text node avoids interpreting plain user content as document markup.
Encryption at rest|Write a protected backup|Encrypted bytes|Separate key management from stored data and test recovery with authorized keys.
Secrets management|Rotate a database credential|Service refreshes configuration|Load secrets through protected runtime access and avoid embedding them in frontend bundles.
Zero trust|Internal caller requests sensitive data|Verify identity and permission|Network location alone gives no entitlement to a resource.
Audit records|An administrator changes a role|Actor and outcome recorded|Record time, actor, action and resource while excluding credentials and sensitive payloads.
`


const professional=`
#Test engineering|Fixture,Runner,App,Assert
Jest unit tests|Expect sum of 2 and 3 to equal 5|Assertion passes|A deterministic test compares the actual return value with an independently chosen expectation.
Vitest mocking|Replace a clock with a fixed instant|Repeatable date test|A fake clock removes dependence on the machine’s current time.
Playwright browser tests|Reserve a book then reload|Reservation remains|An assertion after reload checks persistence as well as the initial UI.
Cypress component tests|Mount an unavailable product|Buy button disabled|A focused component test checks the state a user can actually observe.
Postman API tests|Create a resource|Check 201 and Location|Verify the status, response schema and new resource address together.
Contract testing|Remove a field required by a consumer|Contract check fails|Consumer expectations can expose an incompatible provider change before rollout.
Regression testing|Replay a previously fixed bug|Original symptom absent|Keep a small reproducible case in the suite to catch future regressions.
Code coverage|Run 80 of 100 statements|80 percent coverage|Executed lines tell you which code ran. Assertions determine which outcomes were verified.
#Quality labs|Plan,Runner,Target,Report
Load testing with k6|Model steady expected demand|Measure latency and errors|Compare steady throughput against a service target in an isolated test model.
Stress testing|Increase simulated work above capacity|Queue grows|Demand beyond sustainable throughput increases pending work and waiting time.
Spike testing|Sudden simulated traffic burst|Temporary backlog|A short peak can consume spare capacity faster than extra instances become ready.
Endurance testing|Stable traffic and rising memory|Investigate retention|A long run can reveal resource growth that brief tests miss.
Database testing|Roll back a test write|Original count restored|Check persistent state in addition to the application response.
Accessibility testing|Navigate a form without a mouse|Every action reachable|Check logical focus order, visible focus and names for controls.
Security regression tests|A reader requests an editor action|403 and zero writes|An authorization test should verify both the denial and the lack of side effects.
Test doubles|Stub the payment response|No live charge|An isolated fake provider allows repeatable success and failure cases.
#Developer workflow|Editor,Git,Remote,Review
Linux paths|Resolve ./src from /app|/app/src|Relative paths start at the current working directory.
Shell pipelines|Pipe three lines to wc -l|3 newline characters|A pipe connects one program’s standard output to the next program’s standard input.
Package managers|Install from a lockfile|Reproducible dependency versions|A lockfile records resolved dependencies to reduce variation between machines.
Build tools|Bundle imported modules|Browser assets|A build tool follows dependency links and emits files the target runtime understands.
Git staging|Stage one edited file|Only that change enters the index|A commit records the staged snapshot while other edits remain in the working directory.
Git branches|Create a feature branch|New branch at current commit|A branch is a movable reference to a commit in the history graph.
GitHub pull requests|Propose feature branch changes|Reviewable diff|A pull request brings review comments and automated checks together before merge.
GitHub Actions|Push a matching change|Workflow starts|An event triggers jobs whose steps run on configured runners.
#Containers|Source,Builder,Image,Runtime
Docker images|Build a Dockerfile|Versioned image|Each build step contributes to the image configuration or reusable filesystem layers.
Containers|Run the same image twice|Two runtime instances|Processes can share image layers while keeping separate writable layers.
Volumes|Replace a container using a named volume|Volume data persists|The volume lifetime is separate from the particular container using it.
Docker Compose|Start web and database services|Shared service network|Services can use their configured names to reach each other on a shared network.
Container registries|Pull by immutable digest|Exact image contents|A digest identifies content while a tag can move to a newer build.
Kubernetes pods|Schedule a two-container pod|Shared network namespace|Containers in a pod can communicate via localhost.
Kubernetes services|Replace a pod|Stable service endpoint|The service selects ready backends as individual pod addresses change.
Autoscaling|Sustained demand exceeds target|Desired replica count rises|Scaling reacts to measured demand and needs time to start and warm new instances.
#Cloud platforms|User,Edge,Compute,Storage
AWS fundamentals|Host a web API with EC2 and S3|Separate compute and objects|Virtual machines run the service while object storage holds static files.
Azure fundamentals|Connect an app to Blob Storage|Managed application and files|The application can access stored objects using an assigned service identity.
Google Cloud basics|Deploy a container to Cloud Run|Managed request handling|The platform routes requests to container instances and adjusts capacity with demand.
Serverless functions|An upload triggers resizing|Derived thumbnail|An event invokes short-lived work. Store results outside the function instance.
Virtual private clouds|Place a database in a private subnet|Application-only data path|Routing and access rules restrict which services can reach storage.
Nginx reverse proxy|Forward /api to an upstream|One public origin|A reverse proxy accepts client traffic and selects the configured backend.
Load balancing|Distribute six requests round robin|Three per healthy server|With two healthy targets and no affinity, alternating assignments split six requests evenly.
Domain configuration|Alias an app hostname|Resolve through the target name|DNS maps the name while the HTTPS certificate must also cover the requested hostname.
#Release engineering|Commit,Pipeline,Staging,Live
Infrastructure as Code|Review a configuration change|Planned resource diff|Versioned infrastructure definitions make configuration changes reviewable and repeatable.
Terraform state|Compare declared and tracked resources|Proposed reconciliation|State links resource declarations to managed objects so a plan can describe changes.
Environment separation|Test a release in staging|Production data unchanged|Use separate credentials and datasets while keeping runtime configurations comparable.
TLS certificates|A certificate has expired|Connection validation fails|Renew before expiry and verify that the deployed certificate chain matches the host.
Blue-green releases|Route traffic to the new pool|Previous pool stays ready|Keeping the old environment available makes switching back fast when data remains compatible.
Rolling updates|Replace one instance at a time|Mixed versions temporarily|Old and new versions must interoperate during the transition.
Schema rollback|Restore code after dropping a column|Older build may fail|Expand the schema first and defer destructive cleanup until rollback is no longer needed.
Feature flags|Disable a new checkout feature|Previous flow resumes|A runtime flag separates feature exposure from the deployment of its code.
#Architecture patterns|UI,Boundary,Domain,Adapter
Monolith|Deploy a change to one module|Whole application deployed|A single deployable simplifies local calls and couples release timing.
Modular monolith|Change inventory internals|Stable module interface|Explicit boundaries reduce accidental dependencies inside one deployment.
Microservices|Scale checkout independently|Additional checkout replicas|Independent services add network calls, failure modes and deployment coordination.
MVC|Submit an edit|Controller updates model and selects view|Separate input handling, domain data and presentation responsibilities.
Clean architecture|Replace a database driver|Domain logic unchanged|Dependencies point toward the business rules through interfaces defined by the inner layers.
Hexagonal architecture|Swap an email adapter for a fake|Same application port|Ports describe required capabilities while adapters implement external details.
Domain-driven design|Compare a sales order with a shipping order|Two bounded contexts|Each domain defines its own vocabulary and translates across boundaries.
Service mesh|Route a service call through proxies|Traffic policy applied|A mesh can enforce network policy and gather telemetry outside application handlers.
#Distributed workflows|Producer,Log,Consumer,View
Event-driven design|Emit OrderPlaced|Subscribers react independently|An event records something that happened without requiring the producer to call each subscriber.
CQRS|Submit a write then refresh a projection|Read model may lag|Separate command and query paths can use different representations and update schedules.
Event sourcing|Replay deposits of 10 and 15|Balance 25|Rebuilding state from ordered events preserves the history behind a current value.
Saga compensation|Payment fails after stock reservation|Release reserved stock|A compensating action offsets an earlier committed step in a distributed workflow.
Distributed transactions|A participant cannot prepare|Coordinator aborts|In two-phase commit a failed prepare prevents a global commit.
Circuit breakers|Repeated dependency failures|Open circuit fails fast|After a cooldown a limited probe can test whether the dependency recovered.
Pub and sub|Two independent subscribers|Both receive the event|Separate subscriptions let billing and shipping process the same announcement.
Transactional outbox|Commit order and event together|Relay can publish later|The local transaction avoids committing business data without recording its publication intent.
#Observability|App,Collector,Store,Dashboard
Application logs|A request fails|Structured error entry|Include a timestamp, operation and safe diagnostic context to make events searchable.
Request IDs|One request spans three logs|Correlated records|A shared identifier connects records from the same operation.
OpenTelemetry|Instrument a service call|Span exported|An instrumentation layer records duration, parent relationships and attributes for downstream analysis.
Prometheus|Scrape a request counter twice|Compute a rate|The change in a counter over elapsed time estimates throughput while accounting for resets.
Grafana|Graph latency and errors together|Time-aligned signals|Aligned panels help identify coincident changes that warrant deeper investigation.
Percentiles|P95 latency is 240 ms|About 95% at or below 240 ms|P50 describes the middle and P99 exposes slower tail requests that an average can hide.
CPU and memory|High CPU with stable memory|Investigate compute work|Resource signals narrow the investigation. A profile can reveal expensive functions.
Error tracking|Many failures share a stack trace|One grouped issue|Grouping similar failures highlights frequency and the releases affected.
#Reliability and cost|Traffic,Monitor,Operator,Recovery
Throughput|600 requests in 30 seconds|20 requests per second|Divide completed requests by the observation interval to measure throughput.
Network latency|Two sequential 50 ms round trips|100 ms transit|Dependent round trips accumulate even when server computation is negligible.
SLI and SLO|999 successful calls out of 1000|99.9 percent success|An indicator reports measured performance. An objective sets the desired threshold.
SLA and error budgets|99.9 percent target over 10000 calls|10 failures allowed|An internal error budget measures tolerated misses. A contractual SLA may specify separate consequences.
Health checks|A replica is temporarily unready|Traffic moves to ready replicas|Readiness controls routing while liveness can trigger recovery for a stuck process.
High availability|Lose one of two independent zones|Remaining zone serves traffic|Redundancy helps only if the surviving capacity and dependencies can carry demand.
Incident response|A release raises error rates|Mitigate and verify recovery|Assign ownership, restore service, communicate impact and document follow-up actions.
Cloud cost|100 instance hours at 0.10 each|10 compute units of cost|Add storage, egress and managed service charges before comparing complete designs.
#AI applications|Prompt,Retriever,Model,Output
Tokens and context|900 input tokens, 1200 total budget|300 tokens remain|Reserve space for instructions, retrieved text and output within the available context.
Embeddings|Encode a question and documents|Comparable vectors|Use a compatible embedding model for both query and indexed passages.
Chunking|Split a long manual at headings|Searchable passages|Smaller sections improve specificity while shared context can preserve meaning across boundaries.
Retrieval augmented generation|Retrieve passages before answering|Grounded draft|Supply relevant evidence with the question and verify that the resulting claims follow from it.
Streaming output|First token arrives before completion|Progressive display|Streaming can reduce perceived wait while total generation time remains similar.
Conversation memory|A thread exceeds the context window|Select relevant history|Retain essential facts and recent turns while controlling context size and privacy.
Model evaluation|8 correct answers out of 10|80 percent sample accuracy|A small evaluation set gives limited evidence. Include hard cases and compare across releases.
AI cost control|Repeated identical public queries|Reuse eligible results|Cache only when permissions, model version, input and freshness requirements match.
#Performance design|Client,Edge,Service,Data
Critical rendering path|Large blocking stylesheet|First paint delayed|Reduce critical CSS and avoid shipping unused blocking rules on the initial route.
Bundle budgets|240 KB bundle, 200 KB target|40 KB over budget|A build check makes size regressions visible before release.
Debouncing|Five keystrokes within one debounce window|One final search|Resetting a timer on input lets the last value trigger the request after typing stops.
Request cancellation|A newer search supersedes the old one|Ignore the stale result|Cancel obsolete work where possible and verify the response belongs to the current query.
Cache stampede|Many readers miss the same key|Coalesce duplicate reads|One in-flight lookup can serve several waiting readers and protect storage.
Backpressure|Producer 120/s, consumer 90/s|Backlog grows by 30/s|Bound pending work and slow admission when downstream capacity is exhausted.
Capacity planning|900 requests per second at 300 per instance|Three at full utilization|Add headroom for bursts and failures before choosing the production fleet size.
Disaster recovery|Backups every hour, restore in 20 min|Up to one hour of data at risk|Recovery point measures tolerable data loss. Recovery time measures how long restoration may take.
`


const extras=[],catalogue=[],originals=modules.slice(),roles='cgat'
for(const group of (atlas+professional).trim().split('#').filter(x=>x.trim())){
 const [head,...rows]=group.trim().split('\n'),[name,parts]=head.split('|'),labels=parts.split(',')
 mod(name);extras.push(modules.at(-1))
 const cases=rows.map(r=>r.split('|'))
 cases.forEach(([topic,input,out,why],i)=>{
 const id='study-'+topic.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
 const alt=cases[(i+1)%cases.length],other=cases[(i+3)%cases.length]
 const questions=[
 ['Which result fits this input?',out,alt[2],other[2]],
 ['Which principle explains this outcome?',why,other[3],alt[3]],
 ['Which example uses the same principle?',input,alt[1],other[1]]]
 const steps=[
 ['Example',topic,input,`What do you expect to happen when you encounter this example?`,'c','',input],
 ['Context',`Start with ${labels[0]}`,`Consider “${input}” in the context of ${name.toLowerCase()}.`,`Follow the highlighted handoff from ${labels[0]} to ${labels[1]}. This is a conceptual model.`,'cg','c>g',labels[0]+' → '+labels[1]],
 ['Predict','Predict the outcome',input,'Choose an outcome in the guide. You can try another answer before continuing.','cga','g>a',topic],
 ['Result',out,why,`Compare the starting condition “${input}” with the result.`,'cgat','a<t',out],
 ['Explain','Explain the result',`The observed result is “${out}”. What accounts for it?`,'Use the relationships in the diagram to check your reasoning.','cgat','t<a a<g',out],
 ['Contrast',`Compare with ${alt[0]}`,`${alt[1]} → ${alt[2]}. ${alt[3]}`,why,'cgat','c>g g>a a<t',alt[0]],
 ['Recap','Connect cause and effect',why,`${input} → ${out}`,'cgat','c>g g>a a>t t<a a<g g<c',out]
 ].map(([caption,title,body,tip,nodes,route,tag],j)=>({caption,title,body,tip,nodes,route,tag,kind:caption,change:tag,metric:'Stage',values:[`${j+1} / 7`],quiz:({2:questions[0],4:questions[1],6:questions[2]})[j]}))
 add(id,topic,`What happens in this example? ${input}`,[[3,'Predict the outcome'],[5,'Explain the mechanism'],[7,'Recognize a related example']],steps)
 let l=lessons.at(-1)
 Object.assign(l,{labels,input,out,why,questions,alt});catalogue.push(l)
 })
}
modules.splice(0,modules.length,...[originals[0],extras[0],extras[1],originals[1],...extras.slice(2,7),originals[2],originals[3],extras[7],originals[4],...extras.slice(8,10),originals[5],...extras.slice(10,13),originals[6],originals[7],...extras.slice(13,15),originals[8],originals[9],originals[10],...extras.slice(15,18),originals[11],...extras.slice(18)])
lessons.length=0
modules.forEach((m,i)=>m.items.forEach(l=>{l.m=i;l.index=lessons.length;lessons.push(l)}))

