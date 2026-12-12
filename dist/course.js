
const modules=[], lessons=[], mod=name=>modules.push({name,items:[]})
function add(id,name,question,goals,steps){
 let m=modules.at(-1),lesson={id,name,question,goals,steps,m:modules.length-1,pos:m.items.length,index:lessons.length}
 m.items.push(lesson);lessons.push(lesson)
}
mod("Foundations")
const cold="c>g g>a a>k k<a a>d d<a a>k a<g g<c",warm="c>g g>a a>k k<a a<g g<c",missing="c>g g>a a>k k<a a>d d<a a!g g!c"
const first=[
["Open book","A reader clicks a book","You’re browsing a library. You click The Odyssey to see whether it’s available. The browser knows the book’s ID, but it still needs the latest details.","The frontend handles the click. The backend will look up the book and send data back for the browser to display.","c","","GET /v1/books/42","—|—|—|—","Setup","Click · book 42"],
["Send","The frontend sends a request","The click handler calls fetch('/v1/books/42'). The browser sends an HTTPS request to the library’s API gateway. Follow the orange dot.","GET asks for a representation of a resource. Here, 42 identifies the book.","cg","c>g","GET /v1/books/42","—|—|—|—","Request","Browser starts loading"],
["Route","The gateway picks a handler","The gateway matches GET and the path /v1/books/42. It forwards the request to the catalogue backend, where the handler reads 42 as the book ID.","The gateway selects a service. The service decides how to find the data.","cga","g>a","GET /v1/books/:id","—|—|—|—","Backend","Handler · getBook(42)"],
["Lookup","Is the book already cached?","The backend checks a fast store called a cache for book:42. This is the first lookup, so the cache replies MISS. The database has yet to receive a query.","A miss only means the cache has no usable copy. The book may still exist.","cgak","a>k k<a","book:42 → MISS","—|—|MISS|0","Cache","Cache empty"],
["Read","The database finds a row","The backend sends a query with 42 as a bound parameter. The database returns one row with the book’s title and availability.","This one read takes 33 ms in our example. What work could the next reader skip?","cgakd","a>d d<a","SELECT … WHERE id = $1","—|—|MISS|1","Data","42 · The Odyssey · available"],
["Fill","Save a copy for later","The backend stores the record under book:42 for 60 seconds. The database remains the source of truth if the copy expires.","A short lifetime limits how long a reader might see an older value. A write can also invalidate the copy.","cgakd","a>k","SET book:42 · 60 s","—|—|MISS|1","Cache","Cache now holds book 42"],
["Reply","JSON becomes a book page","The service sends a 200 OK response through the gateway. The browser reads the JSON, updates its state and renders the book title. Follow the green dot back.","The cold request took 48 ms. Open the latency tile for the breakdown. The animation runs slowly so you can follow each hop.","cgakd","a<g g<c","200 OK · The Odyssey","48 ms|200|MISS|1","Response","Loading ends · book displayed"],
["Hit","Another reader takes a shortcut","A second reader opens the same book before the copy expires. The backend finds book:42 in the cache and returns it without querying the database.","The warm request takes 12 ms. That saves 36 ms, or 75% of the original 48 ms.","cgakd",warm,"200 OK · cache hit","12 ms|200|HIT|0","Compare","48 ms → 12 ms"],
["Missing","What if the book is missing?","The reader asks for book 99. The cache misses and the database returns zero rows. The service sends 404 through the gateway. The frontend replaces the spinner with “Book not found”.","Both cold lookups missed the cache. Only the empty database result led to a 404 here.","cgakd",missing,"GET /v1/books/99 · 404","47 ms|404|MISS|1","Error","0 rows · book not found"],
["Recap","Trace the whole stack","Pick Cold, Warm or Missing on the diagram. Predict which path the request will take, then watch the response reach the browser.","The frontend draws the result, the gateway routes the request, and the backend reads from the cache or database.","cgakd",cold,"200 OK · The Odyssey","48 ms|200|MISS|1","Recap","Compare all three paths"]
].map(([caption,title,body,tip,nodes,route,tag,values,kind,change])=>({caption,title,body,tip,nodes,route,tag,values:values.split('|'),kind,change}))
add("request-journey","How a full-stack request travels","What happens between clicking a book and seeing its details on screen?",[[2,"How a click becomes a request"],[3,"What the backend handles"],[6,"When the database is needed"],[7,"How JSON updates the screen"],[9,"A cache miss vs. a missing book"]],first)
// Compact storyboards. Each line defines a step and its playable routes.
function lesson(id,name,q,config,story){
 const [nodes,metric,objective1,objective2]=config.split('|')
 let steps=story.trim().split('\n').map((row,i)=>{
 let [caption,title,route,tag,value,body,tip]=row.split('|')
 let chars=route.replace(/[^a-z]/g,'')
 return {caption,title,route,tag,body,tip,change:metric+' · '+value,nodes:nodes.slice(0,Math.max(1,...[...chars].map(c=>nodes.indexOf(c)+1))),kind:['Setup','Trace','Result','Recap'][i],values:[value,tag]}
 })
 for(let i=1;i<steps.length;i++)if(steps[i].nodes.length<steps[i-1].nodes.length)steps[i].nodes=steps[i-1].nodes
 add(id,name,q,[[2,objective1],[3,objective2],[4,steps[3].title]],steps.map(s=>({...s,metric})))
}
lesson("http","Anatomy of HTTP","What travels inside a request and a response?","cga|HTTP status|Read a method and path|Distinguish headers from a body",`
Method|Ask for one book||GET /v1/books/42|Pending|The browser prepares a GET with a path identifying one book. This request needs no body.|The path tells the server which resource the reader selected.
Headers|Choose a format|c>g|Accept: application/json|Pending|The browser sends an Accept header along with the request. It tells the server which formats the client understands.|Headers carry information about the exchange.
Handler|Build the response|g>a a<g|Content-Type: application/json|200|The handler finds the book and serializes its fields into JSON. It sets Content-Type to describe the bytes it actually returns.|Accept expresses a preference. Content-Type describes the message.
Body|Read the returned fields|g<c|{"id":42,"available":true}|200|The browser checks the status, parses the body and enables the Reserve button. A failed response needs its own handling.|Check response.ok before treating the data as a book.`)
lesson("status","Resources & status codes","How does the frontend decide which message to show?","ca|Status|Match an action to a resource|Handle success and missing data",`
Read|Open one resource|c>a a<c|GET /books/42|200|A GET on an existing book returns the current representation. Show its title on the page.|A resource is something the API gives an address.
Create|Create a reservation|c>a a<c|POST /reservations|201|The backend creates reservation 7 and returns its new location. The UI can link to that address.|201 reports that a resource was created.
Cancel|Remove the reservation|c>a a<c|DELETE /reservations/7|204|The server cancels the reservation and sends a successful response with no body. The UI removes the row.|Parsing JSON from this empty response would fail.
Missing|Open the old link|c>a a!c|GET /reservations/7|404|The saved link points to a reservation that is gone. Show an explanation and a way back to the list.|A completed HTTP exchange can still report an error.`)
mod("Frontend")
lesson("render","HTML, CSS & the DOM","How do files turn into pixels in the browser?","cefp|Visible output|Describe the DOM and CSS rules|Separate layout from paint",`
HTML|Fetch the library page|c>e e<c|GET /library|HTML|The browser downloads a document with a main heading, a book list and a stylesheet link.|HTML supplies the structure and meaning of the page.
Parse|Build a document tree|c>f|main › list › book|DOM|The browser turns nested HTML elements into nodes in the document object model, or DOM. JavaScript can update those nodes.|One list item corresponds to one book in this example.
Style|Resolve the card styles|e<c c>f|.book { width: 12rem }|Styled tree|The stylesheet arrives and the browser resolves matching rules. Layout calculates each card’s size and position.|Changing the available width can move the next book onto a new line.
Paint|Draw the page|f>p|3 cards · 2 rows|Pixels|The browser paints the text, backgrounds and covers, then combines layers into the image you see.|Inspect the pipeline in order. Structure comes first, then style, layout and paint.`)
lesson("components","Components & state","How can two parts of a page agree on the same count?","cfbp|Saved books|Trace a click to shared state|Render two views from one value",`
Start|Two views of one list|f>b+f>p|saved = []|0|The toolbar shows zero saved books and the card shows an empty bookmark. Both read the same list.|Keeping two separate counts makes it easy for them to drift apart.
Click|Send a bookmark event|c>f|save(42)|0|A reader clicks the bookmark on book 42. The component asks its parent to update the list.|An event describes what happened. The state stores the result.
Update|Render both views|f>b+f>p|saved = [42]|1|The parent stores a new list containing 42. The badge reads its length and the card checks membership.|Both components now agree because both read the updated list.
Remove|Toggle the same book|c>f f>b+f>p|saved = []|0|Clicking again filters out 42. The count drops and the bookmark becomes empty in the same update.|This in-memory list lasts only until the page reloads.`)
lesson("forms","Forms & validation","Where should an invalid reservation stop?","cfad"+"|Rows saved|Give immediate field feedback|Enforce the rules on the server",`
Input|Read a quantity|c>f|quantity = 0|0|A reader enters zero copies. The input holds text, so the form parses the value and checks for a positive integer.|Put the feedback beside the field and associate it with the input.
Check|Explain the mistake|f!c|Enter at least 1|0|The form shows the rule and keeps the reader’s other inputs. No network request leaves this browser.|Client checks make correction fast.
Submit|Validate the submitted data|c>f f>a a!f|422 · limit is 3|0|The reader enters four. The API checks the account limit of three and rejects the request before writing anything.|The backend must enforce its own rules on every submission.
Save|Confirm a valid request|f>a a>d d<a a<f f<c|201 · 2 copies|1|The reader selects two copies. The service validates availability, commits one reservation row and returns its ID.|Show success once the write has been confirmed.`)
mod("Browser & network")
lesson("dns","DNS, TCP & TLS","How does the browser reach a new HTTPS origin?","cnge|Elapsed|Explain a DNS lookup|Identify the purpose of TLS",`
Origin|Read the address||https://library.example|0 ms|The URL gives a scheme and host. This example starts without a cached address or a reusable connection.|We’ll follow a new HTTPS connection over TCP.
Resolve|Find the server address|c>n n<c|203.0.113.7|20 ms|The browser asks a resolver for the host’s address. The resolver returns an IP address with a cache lifetime.|A cached answer can save this lookup on the next visit.
Connect|Set up the connection|c>g g<c c>g g<c|TCP + TLS|80 ms|TCP establishes a reliable connection. The TLS handshake authenticates the server and establishes encryption keys. Together they add 60 ms here.|The address tells the browser where to connect. Certificate checks help verify the server’s identity.
Fetch|Send the encrypted request|c>g g>e e<g g<c|GET /library|105 ms|The gateway obtains the page from the web host and sends it back. The transfer adds 25 ms to the 80 ms of setup.|Reusing the connection can remove much of the setup cost for later requests.`)
lesson("fetch","Fetch & UI states","How does a page stay usable while data is in flight?","cfa|UI state|Display a loading state|Recover from an HTTP error",`
Ready|Start with an idle view||Search books|Idle|The input is ready. There is no active search and the reader can type a title.|An empty search field and a search with no matches are different states.
Await|Wait without blocking|c>f f>a|GET /books?q=sea|Loading|The frontend sets loading before starting the asynchronous fetch. The browser remains free to respond to input.|Keep the query visible so the reader knows which search is running.
Error|Show a retry option|a!f f!c|503 · unavailable|Error|The server responds but cannot handle the search. The frontend checks the HTTP status and offers a retry.|Fetch can resolve normally for a 503 response. Check the status explicitly.
Retry|Render the successful result|c>f f>a a<f f<c|200 · 3 matches|Ready|A retry succeeds. The frontend clears the error, stores the three matches and replaces the loading message with the list.|Every outcome should clear the loading state.`)
lesson("cdn","Static assets & CDN","Why can the same cover image load faster on a second visit?","ceo|Origin reads|Trace an edge miss|Explain fingerprinted URLs",`
Asset|Request a book cover|c>e|cover.a1.webp|0|The browser requests a cover from a nearby content delivery network edge. This edge has never seen the filename.|The suffix a1 represents a short content fingerprint.
Miss|Contact the origin|e>o o<e|Edge MISS|1|The edge downloads the image from object storage and keeps a copy according to its caching rules.|The first reader pays for the trip to the origin.
Hit|Serve another reader|c>e e<c|Edge HIT|0|Another reader near this edge requests the same file. The edge returns the saved bytes immediately.|The counter shows origin reads per request.
Change|Ship an updated image|c>e e>o o<e e<c|cover.b2.webp|1|A new cover has a different fingerprint. Updated HTML references the new URL, which the edge fetches independently.|A new URL lets immutable copies of the old file expire naturally.`)
mod("Backend")
lesson("routing","Gateway routing","How can a single domain serve more than one backend?","cgau|Destination|Match a path prefix|Explain a route rejection",`
Entry|One address for the app|c>g|api.library.example|Gateway|The browser connects to one public address. The gateway examines the path and method of each request.|The client does not need the internal addresses of the services.
Books|Match the books prefix|c>g g>a|GET /books/42|Catalogue|The gateway forwards a read under /books to the catalogue handler, including the requested ID.|Routing selects the code responsible for the resource.
Orders|Choose a second service|c>g g>u|POST /orders|Orders|An order uses the same host but a different path. Only the order service receives this request.|Different services can evolve independently behind the same public endpoint.
Reject|Stop at an unknown path|c>g g!c|404 · /unknown|None|No route matches this path. The gateway returns a 404 directly. Both backend branches stay idle.|When debugging, check whether a request reached a handler at all.`)
lesson("layers","Handlers & business logic","Which part of the backend decides whether a loan is allowed?","ghad|Result|Separate HTTP parsing from rules|Identify the persistence layer",`
Handler|Turn HTTP into inputs|g>h|POST /loans|Parsed|A request handler parses a book ID and takes the member ID from the authenticated session.|Keep transport details near the edge.
Service|Check the loan policy|h>a|2 active · limit 3|Allowed|The service applies the borrowing limit. A member with two active loans can borrow one more.|Use the same rule for the website and the mobile app.
Storage|Commit the loan|a>d d<a|INSERT loan|Saved|The storage layer locks the relevant records and checks availability and limits again within the transaction.|A second checkout may have arrived while the first was processing.
Response|Translate the outcome|a<h h<g|201 · loan 8|Created|The handler returns a created response containing the loan ID. A conflict would need its own HTTP outcome.|Separate transport, business decisions and durable storage so each can be tested.`)
lesson("fanout","Parallel service calls","How long does a page wait for two independent services?","cgat|Service time|Identify independent work|Calculate the slower branch",`
Screen|Build one detail view|c>g|GET /detail/42|Pending|A book page needs its title and reviews. Both services can look up data using the same ID.|Neither call needs the other service’s result.
Serial|Fetch data in order|g>a a<g g>t t<g|20 + 35 ms|55 ms|The gateway waits 20 ms for the book and then 35 ms for the reviews. The waits add up.|Serial work makes sense when the second request depends on the first.
Parallel|Start both calls together|g>a+g>t a<g+t<g|max(20, 35)|35 ms|Send the two requests together. The title arrives first, but the full page still waits for reviews.|The slower branch determines the wait in this simplified model.
Join|Combine the results|g<c|55 − 35 = 20 ms|35 ms|The gateway returns one combined payload. Parallel calls save 20 ms here, ignoring coordination overhead.|Define what the page will show if reviews fail while the title succeeds.`)


mod("API contracts")
lesson("rest","REST resources","How do methods change what happens at one URL?","cad|Outcome|Choose a collection or an item|Match the method to the intent",`
List|Browse a collection|c>a a<c|GET /books|200|The collection returns a page of summaries. Each has an ID.|Use that ID to request more details.
Item|Address one book|c>a a>d d<a a<c|GET /books/42|200|The service reads one book and returns the complete record.|A GET should leave the book unchanged.
Edit|Update one field|c>a a>d d<a|PATCH /books/42|200|An authorized editor sends only the changed title. The service checks the edit and saves it.|PATCH describes a partial modification.
Verify|Read the updated title|c>a a>d d<a a<c|GET /books/42|200|The same address now returns the revised title. The ID has stayed stable.|URLs identify resources. Methods express the requested operation.`)
lesson("graphql","GraphQL selections","How can two screens request different fields from one endpoint?","chat|Fields|Read a selection set|Follow nested resolvers",`
Card|Ask for a title|c>h|book { title }|1|The card needs only the title of book 42. Its GraphQL query names that field.|We show the selection with the ID argument omitted for space.
Resolve|Load the record|h>a a<h h<c|{ title: "The Odyssey" }|1|A resolver asks the catalogue for the book. The response contains the selected title.|A small response can still involve a large database query.
Detail|Include review scores|c>h h>a+h>t|book { title reviews { score } }|2|The detail page also asks for review scores. The server can resolve both branches from the same ID here.|One client request may start multiple backend operations.
Return|Shape the response|a<h+t<h h<c|title + reviews[].score|2|The handler assembles a nested object matching the selection. The client reads scores from the reviews array.|Watch backend work as well as response size when adding fields.`)
lesson("rpc","RPC & streaming","What changes when a method gives more than one answer?","cwa|Messages|Recognize a remote method|Distinguish a stream from polling",`
Method|Name the operation|c>w|WatchStock(42)|0|The client calls a typed method through a streaming gateway. The server accepts a book ID.|The contract names an operation and the messages it can return.
Open|Subscribe to availability|w>a a<w w<c|available: 3|1|The first message reports three copies. The stream stays open.|A unary method would finish after a single response.
Update|Deliver a change|a~w w~c|available: 2|2|Another reader borrows a copy. A second message arrives over the existing stream.|The client did not need to poll again.
Close|Release the subscription|c>w w>a|Cancel stream|2|The reader leaves the page. Cancellation lets the server release the subscription.|Long-lived streams need cleanup and a reconnect plan.`)
mod("Databases")
lesson("sql","Tables, keys & joins","How do two tables become one reading list?","adb|Result rows|Connect tables with keys|Predict a join result",`
Books|Identify a book|a>d|books.id = 42|1|The books table has a primary key. Only one row can have ID 42.|The title can change while the key remains stable.
Loans|Connect a loan|a>b|loans.book_id = 42|2|Two historical loans refer to the same book using a foreign key.|One book can appear in many loan records.
Join|Match the keys|b>d|book_id = books.id|2|An inner join pairs each matching loan with the book row. The title appears twice in the joined output.|The arrows represent logical matches inside one database.
Project|Choose output columns|d<a|SELECT title, due_date|2|The API returns two loan dates and the same title. No title needed to be stored in the loan table.|Count matching pairs to predict how many rows a join produces.`)
lesson("indexes","Indexes & queries","Why can a lookup skip most rows?","aid|Pages read|Compare scanning and seeking|Account for index maintenance",`
Scan|Start without an index|a>d|Find code BK42|100|The table spans 100 pages and the match is on the last page. A sequential scan reads them all.|Pages are groups of stored rows.
Seek|Follow an index|a>i|BK42 → page 100|3|A B-tree search follows the sorted keys through three index pages and finds a row pointer.|An index adds a separate ordered structure.
Read|Fetch the target row|i>d d<a|3 + 1 pages|4|The pointer leads directly to one table page. Four page reads replace the scan of 100 in this example.|A query returning most rows may still favor a scan.
Cost|Keep both copies current|a>d d>i|INSERT + index update|Varies|Adding a book updates the table and its index. That extra work takes space and write time.|Measure frequent queries before deciding which columns to index.`)
lesson("transactions","Transactions & consistency","What happens when two people want the last copy?","cadu|Copies left|Protect a stock update|Explain a stale replica",`
Stock|Two people see one copy|c>a a>d d<a|available = 1|1|Both readers saw the same earlier snapshot. Neither has reserved anything yet.|The checkout transaction must verify stock again.
Commit|Reserve atomically|a>d d<a|UPDATE … WHERE stock > 0|0|The first transaction decrements stock and records the reservation. It commits both changes together.|A failure before commit can roll both changes back.
Conflict|Handle a competing update|u>d d!u|0 affected rows|0|The second order service tries the same conditional update. No stock remains, so it reports a conflict.|Inspect the affected row count before confirming success.
Read|Read the latest stock|c>a a>d d<a a<c|Read from primary|0|The browser refreshes using the primary database. A replica that has not applied the write yet could still show one.|Route a read that must reflect a recent write to a sufficiently current source.`)
mod("Data delivery")
lesson("pagination","Pagination & cursors","How do you continue a list without repeating the last item?","cad|Returned|Use a stable ordering|Read a continuation cursor",`
Order|Choose an order|c>a|GET /books?limit=3|0|Five books have IDs 10, 12, 15, 18 and 21. The API orders them by unique ID.|A stable tie-breaker matters when sort values repeat.
First|Read the first page|a>d d<a a<c|10 · 12 · 15|3|The first three results end at 15. The API returns a cursor representing this boundary.|A real cursor may encode several sort fields.
Next|Continue after 15|c>a a>d|WHERE id > 15|Pending|The next request includes the cursor. The service continues strictly beyond the last ID.|Using greater than or equal would repeat book 15.
End|Detect the end|d<a a<c|18 · 21|2|Only two books remain, so the server omits a continuation cursor. The UI hides Load more.|A new book with a lower ID will appear on a fresh traversal.`)
lesson("etag","Freshness & ETags","When can a browser reuse a saved response?","cea"+"|Body size|Use an entity tag|Interpret a 304 response",`
Store|Save the representation|c>e e<c|ETag: "v1"|8 KB|The browser saves a public book summary with its version tag and freshness lifetime.|During freshness the browser can reuse it under this cache policy.
Check|Revalidate the old copy|c>e e>a|If-None-Match: "v1"|Pending|The saved copy is stale. The browser asks whether version v1 still matches.|The validator travels in a request header.
Reuse|Keep the existing bytes|a<e e<c|304 Not Modified|0 B|The version matches. The 304 carries no message body and the browser reuses its stored representation.|Response headers still travel over the network.
Replace|Download the new version|c>e e>a a<e e<c|200 · ETag: "v2"|9 KB|After an edit the tag differs. The browser receives a new body and replaces the old copy.|Compare body bytes separately from the total transfer.`)
lesson("invalidation","Cache invalidation","Why might a new title look old after saving?","akd|Version|Spot a stale value|Refill a cache after an edit",`
Before|Both stores agree|a>k k<a|book:42 = v1|v1|The service reads version one from the cache. The database holds the same value.|The cache is a temporary copy.
Edit|Commit the new title|a>d d<a|Database = v2|v2|An editor changes the title. The database commits version two while the cache still holds version one.|A cached read in this gap could show stale data.
Evict|Remove the stale entry|a>k|DEL book:42|Empty|After commit the service evicts the old cache key. The next lookup will miss.|Plan for failed invalidation and concurrent reads.
Fill|Fetch the current record|a>k k<a a>d d<a a>k|book:42 = v2|v2|The next read loads version two and stores it for later. Both copies agree again.|Expiry limits how long an uncorrected stale copy can last.`)
mod("Auth & security")
lesson("auth","Sessions & permissions","Who is signed in, and can they edit this book?","csgad|HTTP status|Identify a session|Distinguish 401 and 403",`
Sign in|Establish a session|c>s s<c|Set-Cookie · HttpOnly|200|After successful sign-in the server creates a session. The browser stores an opaque session cookie with Secure and HttpOnly flags.|The browser sends the cookie on eligible requests.
Identity|Check the session|c>g g>s s<g|Member 7|Verified|The gateway uses the session service to establish the caller’s identity. An expired session here would lead to a 401.|Authentication answers who made the request.
Policy|Check the action|g>a a!g g!c|Editor role required|403|Member 7 is a reader. The service denies an edit before it reaches storage. The UI explains the permission requirement.|Authorization checks whether this caller can perform this action.
Read|Allow the permitted action|c>g g>a a>d d<a a<g g<c|GET /books/42|200|The same member can read a public book. The backend checks the read policy and returns the row.|Check permissions on the server for each action.`)
lesson("tenants","Tenant boundaries","How do two libraries keep their private records separate?","csad|Visible rows|Derive scope from a session|Limit a lookup to its tenant",`
Context|Resolve the library|c>s s<c|Member 7 · North|0|A signed-in librarian belongs to the North branch. The service can resolve this from the session.|Branch membership is part of the trusted context.
Scope|Apply the branch filter|c>a a>d|branch = North|Pending|The service combines the requested loan number with the authorized branch in the database lookup.|A loan number on its own is insufficient.
Empty|Protect another branch|d<a a!c|No matching loan|0|The requested loan belongs to South. The scoped query finds no matching row and this API returns 404.|The response does not disclose another branch’s data.
Match|Return a North loan|c>a a>d d<a a<c|North · loan 12|1|A permitted lookup returns one record. Any shared cache must also separate entries by authorization scope.|Keep list, detail and cache lookups consistent.`)
lesson("validation","Safe input & output","How can a review remain ordinary text all the way to the page?","chdp|Review state|Enforce input constraints|Render plain text safely",`
Check|Validate a review|c>h h!c|Rating must be 1–5|Rejected|The server checks type, range and length. A rating of six gets a helpful validation response.|Client checks can reduce mistakes. Server checks enforce the contract.
Bind|Save values separately|c>h h>d|INSERT … VALUES ($1, $2)|Stored|An accepted review is passed as bound values to a parameterized query. The database treats the values as data.|Keep query structure separate from supplied text.
Read|Send a JSON response|d<h h<c|Content-Type: application/json|Received|The handler serializes the saved fields. The browser parses them as data.|Serialization and rendering are separate steps.
Render|Use a text node|c>p|review.textContent = text|Visible|The page inserts the review as plain text. Formatting characters appear literally on screen.|Choose an output method appropriate to the context where the data appears.`)


mod("Reliability")
lesson("limits","Rate limits","What happens when a client uses its last request token?","cga|Tokens left|Count available tokens|Explain a 429 response",`
Bucket|Start with two tokens||2 tokens per client|2|The gateway allows a burst of two calls. One token refills every second up to the maximum of two.|Each accepted request costs one token.
Burst|Accept two reads|c>g g>a c>g g>a|2 requests accepted|0|Two reads arrive before the next refill. The gateway forwards both and empties the bucket.|A burst can exhaust the available allowance.
Wait|Reject the third call|c>g g!c|429 · Retry-After: 1|0|The third call arrives immediately. The gateway responds with a wait time and leaves the backend idle.|A rapid retry would consume more network capacity without helping.
Refill|Try after one second|c>g g>a a<g g<c|200 OK|0|One token refills. The next request uses that token and succeeds.|Respect the wait time and pace future calls.`)
lesson("retries","Timeouts & retries","When is another attempt worth the wait?","cga|Elapsed|Set a timeout|Budget a delayed retry",`
Budget|Set a deadline||Total budget 500 ms|0 ms|The page needs a book within half a second. It reserves a shorter timeout for each attempt.|Include waiting time in the budget.
Timeout|An attempt runs late|c>g g>a|No reply in 150 ms|150 ms|The first GET has no reply before its timeout. The client stops waiting.|The server may still finish its work.
Backoff|Leave space before retrying||Wait 100 ms|250 ms|The client waits 100 ms before retrying. Random variation in this wait can spread out many clients.|Only retry an operation that is safe to repeat.
Success|Finish within the budget|c>g g>a a<g g<c|150 + 100 + 80|330 ms|The next GET succeeds in 80 ms. That leaves 170 ms within the original budget.|Bound the number of attempts as well as the total wait.`)
lesson("idempotency","Idempotent writes","How can a retry return one order instead of creating two?","cud|Orders|Reuse an operation key|Return a saved outcome",`
Intent|Identify one checkout|c>u|Idempotency-Key: K7|0|The client creates one key for this checkout. It keeps that key for any retry of the same order.|A new purchase needs a different key.
Commit|Create and record the result|u>d d<u|K7 → order 81|1|The order service commits the order and its keyed result together. The response is lost before the browser sees it.|A missing response cannot prove that the write failed.
Retry|Recognize the same intent|c>u u>d d<u|K7 · same payload|1|The service checks the key, account and request details. A matching saved result already exists.|Use a uniqueness constraint to guard simultaneous attempts.
Reuse|Return the original ID|u<c|Order 81|1|The browser receives the original confirmation. No second order was inserted.|Retain the key for the entire expected retry window.`)
mod("Background work")
lesson("jobs","Background jobs","Why does a report say accepted before it is ready?","caqw|Job state|Interpret 202 Accepted|Follow work after the response",`
Submit|Request an export|c>a|POST /exports|New|A librarian asks for a large report. Generating it may take several minutes.|Move slow work off the interactive request path.
Accept|Queue a job|a~q a<c|202 · /jobs/8|Queued|The service durably queues job eight and sends a status URL to the browser.|202 confirms acceptance. The file is still being built.
Run|Process the export|q~w w>a|Job 8|Running|A worker takes the message and begins compiling the report. It records progress through the service.|The page can close while the worker continues.
Finish|Read the job status|w>a c>a a<c|GET /jobs/8|Complete|The worker records completion. A later status check returns the download link.|Expose a failure state as well as a completion state.`)
lesson("webhooks","Webhook redelivery","How do you recognize the same event delivered twice?","uwtd|Receipts|Follow an outgoing webhook|Deduplicate a delivery",`
Event|Publish an order update|u~w|Event E9|0|Order 81 ships. The sender queues event E9 for a partner’s webhook endpoint.|One event can have several delivery attempts.
Deliver|Store the event|w~t t>d|E9 · attempt 1|1|The receiver verifies the notification and stores E9 before processing. Its acknowledgement is lost.|The sender cannot tell whether the receiver saved the event.
Repeat|Retry the same event|w~t t>d d<t|E9 · attempt 2|1|The receiver finds the same event ID in its durable inbox and skips the duplicate effect.|Deduplicate by sender and event ID.
Confirm|Acknowledge success|t<w|204 No Content|1|The sender receives success and stops retrying. Two deliveries produced one receipt.|Acknowledge only after durable acceptance.`)
lesson("queues","Queues & consumers","How can workers catch up with a burst of messages?","aqwr|Waiting|Describe a queue backlog|Calculate worker capacity",`
Burst|Queue six notifications|a~q|6 messages|6|Six messages arrive together. The queue holds them until workers are available.|Count waiting messages separately from active work.
One|Run one worker|q~w|2 per second|4|The first worker completes two messages in one second. Four remain.|At this rate the rest would take two more seconds.
Two|Add another worker|q~w+q~r|4 per second|0|Two equal workers each finish two messages in the next second. No more messages arrive.|Independent jobs can be handled concurrently.
Ack|Confirm completion|w<q+r<q|6 completed|0|The workers acknowledge completed jobs. A job interrupted before acknowledgement may be delivered again.|Make repeated processing safe for the same job ID.`)
mod("Testing")
lesson("unit","Unit & component tests","Which checks can run without a live server?","xfa|Tests passed|Isolate a business rule|Check a rendered state",`
Rule|Choose a small function|x>a|canBorrow(2, 3)|0|The test runner calls the loan rule with two active loans and a limit of three.|A pure function needs no database fixture.
Assert|Verify the boundary|a<x x>a a<x|2 → true · 3 → false|2|Two cases check the values on either side of the limit. A third active loan should block borrowing.|An off-by-one error would fail the second assertion.
Component|Render with fixed data|x>f f<x|available = false|3|A component test supplies an unavailable book. It checks that the Reserve button is disabled.|Test the visible behavior a reader depends on.
Scope|Combine quick checks|x>f+x>a|3 checks passed|3|The rule and the component pass in isolation. The real endpoint and storage have yet to be exercised.|Move to an integration test to check those connections.`)
lesson("integration","Backend integration tests","How do you prove a rejected request left storage unchanged?","xhad|Rows saved|Exercise a real handler|Verify database side effects",`
Fixture|Prepare isolated data|x>d|Empty test table|0|The test starts with a clean temporary database and a seeded book. The reservations table is empty.|Use isolated data so another run cannot change the result.
Invalid|Send an invalid quantity|x>h h!x|422 · invalid quantity|0|A request with zero copies fails validation. The test checks both the response code and an empty table.|A correct error response alone cannot prove a write never happened.
Valid|Submit one reservation|x>h h>a a>d|POST /reservations|1|A valid request passes through the actual handler and service to the test database.|Verify the book ID and quantity on the inserted row.
Verify|Read the saved row|d<a a<h h<x|201 · 1 row|1|The returned ID matches the persisted record. The test tears down its fixture after checking the result.|Cover both the HTTP contract and the stored outcome.`)
lesson("e2e","End-to-end testing","Can a reader reserve a book and still see it after refresh?","xcad|Checks|Drive a browser interaction|Verify persistence after reload",`
Open|Start a browser test|x>c|Open /books/42|0|The runner opens a book page with a test account and a known available copy.|Locate the action by its accessible name.
Click|Use the real form|x>c c>a a>d|Click Reserve|1|The test selects Reserve and waits for the request to reach the service. The database records a loan.|Use visible conditions instead of fixed sleeps.
Confirm|Check the confirmation|d<a a<c c<x|Reservation confirmed|2|The browser displays the saved ID. The runner checks the confirmation text.|An optimistic UI could still hide a persistence error.
Reload|Read from the server again|c>a a>d d<a a<c c<x|My loans · 1|3|The test reloads the loans page and finds the same ID. This checks the complete path in both directions.|Keep a few full journeys alongside faster focused tests.`)
mod("Deployment")
lesson("ci","Git, builds & CI/CD","How does a change get from a commit to a live page?","vxje|Release|Trace an automated build|Promote a tested artifact",`
Commit|Record the change|v~x|commit 7ac|Pending|A developer commits a new book card. The repository triggers a continuous integration run.|The commit ID links a release to its source.
Check|Run automated tests|x>j|Tests passed|Checked|The runner checks the frontend and backend tests. A failure would stop this workflow before deployment.|Use the same checks for every proposed change.
Build|Create a release|j>e|bundle.7ac.js|Staged|The build produces versioned assets. The pipeline publishes them to a staging host for a smoke test.|Keep the tested artifact unchanged during promotion.
Ship|Promote the release|j>e|Release 7ac|Live|After checks pass, production points to the tested files. Keep the previous version available for rollback.|A successful build still needs verification after deployment.`)
lesson("rollout","Versions & safe rollout","How do you release a new response shape without breaking older clients?","cgaj|New traffic|Preserve an API contract|Evaluate a canary rollout",`
Baseline|Keep the existing contract|c>g g>a|v1 · title|0%|Current clients read the title field from version one. Removing it abruptly would break their screens.|Preserve required fields for existing clients.
Canary|Try the new version|g>j|v2 · title + author|5%|The gateway directs five of every hundred eligible requests to the new release. It still returns title.|Measure errors and latency separately by version.
Compare|Inspect both versions|g>a+g>j|v1 1% · v2 6% errors|5%|The new release has a higher error rate. The team stops expansion and investigates.|A combined average can hide trouble affecting a small group.
Revert|Return to the known version|c>g g>a a<g g<c|v1 restored|0%|The gateway sends traffic back to the stable version. The new instance remains available for diagnosis.|Rollback restores service while the underlying problem is investigated.`)
lesson("tracing","Distributed tracing","Which part of the request took the longest?","cgad|Elapsed|Follow one trace ID|Separate nested timings",`
Trace|Assign a trace ID|c>g|Trace T42|0 ms|The gateway starts a trace for a slow request. Each downstream operation records a timed span.|A shared identifier connects work across services.
Span|Measure the service|g>a|T42 · service|5 ms|Gateway work before the service call takes five milliseconds. The service begins a child span.|A child span sits inside its parent’s duration.
Store|Measure the slow query|a>d d<a|T42 · query 70 ms|75 ms|The database call takes 70 ms. The clock now reads 75 ms from the beginning of the trace.|Do not add the database span a second time to an inclusive service duration.
Result|Identify the largest cost|a<g g<c|5 + 70 + 5 = 80 ms|80 ms|Finishing the response costs five more milliseconds. Database work accounts for 70 of 80 ms, or 87.5%.|Inspect the query plan first, then measure the same journey again.`)

