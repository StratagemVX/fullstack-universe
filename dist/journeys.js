
// The named stores, services and example contracts are local teaching models.
const stories=`
#Place order|Wireless headphones · ₹2,499 · 1 left|Keep a basket of SKU and quantity pairs. Disable checkout while a purchase is pending.|POST /api/orders|{"sku":"H42","qty":1,"key":"buy-81"}|Verify the shopper’s session and look up the cart owner. Recalculate the total using the catalogue price.|Checkout|Inventory|Payments|201 Created|{"order":"O81","total":2499,"state":"paid"}|Order O81 confirmed · ₹2,499|409 Conflict|Two buyers saw the final pair. The second conditional update affects zero rows, so checkout stops before charging the second buyer.|Refresh availability and remove the unavailable pair. If a payment times out, check the existing purchase key before trying again.|Submit two concurrent purchases for one remaining unit. Assert one paid order, one conflict and a final stock of zero.
Browse|c>g g>a a>d d<a a<g g<c|GET /api/products/H42|Show price and stock|The product page asks the catalogue for H42. It displays the current price and a snapshot of availability. Looking at the page does not reserve a unit.
Basket|c>f f<c|cart = [{sku:"H42", qty:1}]|Add one pair to the cart|The cart updates its badge and calculates ₹2,499 × 1. The frontend keeps the SKU and quantity for checkout. The server decides what the customer actually owes.
Reserve|a>d d<a|UPDATE stock SET qty=qty-1 WHERE sku='H42' AND qty>0|Hold the last unit|Within a transaction the service checks buy-81, reserves one unit and records a pending order. A unique purchase key ties retries to the same order. Commit the hold before contacting payments.
Charge|a>w w<a|authorize(O81, 249900, "INR")|Authorize the payment|The provider receives the amount in paise and a reference to a saved payment method. Use the order ID to deduplicate requests. A rejected authorization releases the inventory hold.
Capture|a>w w<a|capture(O81) → paid|Wait for payment confirmation|The backend checks the provider’s outcome against the order and amount. It records the payment reference so a repeated confirmation cannot cause a second charge.
Confirm|a>d d<a|O81: pending → paid|Finalize the order|Commit the paid state and a receipt event together. If the process stops after capture, reconciliation can use the payment reference to finish the pending order.
Receipt|a~q q~r|OrderPaid · O81|Send the receipt|The notification worker reads the event and sends one receipt for O81. A slow mail provider can delay the message without undoing the purchase.
#Order meal|Masala dosa × 2 · ₹180 · 2.4 km|Collect the restaurant, menu items and saved address. Show a pending order until the restaurant accepts.|POST /api/deliveries|{"restaurant":"R7","meal":"D2","qty":2,"address":"A4"}|Check that the customer owns A4 and the restaurant delivers to its area. Recalculate the menu total.|Dispatch|Orders|Kitchen|201 Created|{"delivery":"D81","state":"accepted","etaMin":27}|D81 accepted · 27 min|Location delayed|The last courier update is four minutes old. An old coordinate can make an estimate look more precise than it is.|Show the last update time, mark the estimate as uncertain and request fresh coordinates before moving the marker.|Replay GPS updates out of order. Verify the marker never jumps back to an older position.
Menu|c>g g>a a>d d<a a<g g<c|GET /restaurants/R7/menu|Load the live menu|The restaurant lists dosa D2 at ₹90. Two portions make ₹180 before fees. A menu entry can sell out while a customer is deciding.
Create|a>d d<a|INSERT D81 · awaiting kitchen|Save the request|The order stores item prices and a delivery address reference. A unique checkout ID lets the app reopen D81 if the phone disconnects.
Kitchen|a>w w<a|D81 accepted · prep 12 min|Ask the kitchen|The kitchen tablet confirms both portions and gives a preparation estimate. If it declines, cancel the request and release any payment authorization.
Assign|a~q q~r r>a|Match courier C5|Find a courier|A dispatch worker looks at nearby available couriers. C5 accepts the job. The service records a single assignment so two couriers cannot collect the same meal.
Estimate|a>d d<a|12 min prep + 15 min travel|Calculate the first ETA|Assume C5 reaches the restaurant during preparation. The example adds 12 minutes of cooking to 15 minutes on the road and stores an initial 27-minute estimate.
@Pickup|w>a a>d a~g g~c|D81 · picked up|Move from kitchen to courier|The kitchen verifies the pickup code. Dispatch changes the order to in transit and pushes the change to the tracking screen.
@Track|r~a a~g g~c|C5 · 1.2 km at 12 km/h|Move the map marker|The tracking worker receives a fresh position. At 12 km/h the remaining 1.2 km takes about six minutes. The client updates the route and the arrival estimate together.
@Deliver|r>a a>d d<a a~g g~c|D81 · delivered|Close the delivery|After confirmation the service records the delivery time, stops location updates and releases the courier for the next order.
#Request ride|Railway station → Campus · 5.2 km|Pin the pickup and destination. Keep the fare estimate separate from a confirmed ride.|POST /api/rides|{"pickup":"Station","drop":"Campus","quote":"Q7"}|Verify the rider, service area and quote expiry. Reject a second active request for the same trip.|Matcher|Rides|Geo index|201 Created|{"ride":"R17","driver":"C2","etaMin":4}|C2 assigned · arrives in 4 min|409 Conflict|Two riders request the same nearby car. Only one conditional assignment can succeed.|Remove the claimed car from this candidate list and offer the trip to the next available driver.|Start two rides with one driver available. Verify the driver has just one active trip.
Nearby|a>w w<a|radius 3 km → C2, C8|Find nearby drivers|A spatial lookup narrows the city to available drivers near the pickup. Filter out stale coordinates before ranking candidates.
Rank|a>w w<a|C2: 4 min · C8: 7 min|Compare road times|A bridge makes the nearest car slower by road. Rank by predicted pickup time and send the first offer to C2.
Claim|a~q q~r r>a a>d d<a|C2 available → assigned|Accept one offer|A worker delivers the offer to the driver app. On acceptance the database updates only an available driver and creates R17 in the same transaction.
@Trip|r~a a>d a~g g~c|R17 · started → complete|Finish the trip|The driver app sends trip events. The service checks their order, saves the final fare and updates the rider’s receipt.
#Send message|Room 7 · “Meet at five?”|Create a temporary bubble keyed by local message m8. Show a pending indicator until the server acknowledges it.|POST /api/rooms/7/messages|{"clientId":"m8","text":"Meet at five?"}|Verify room membership and message length. Associate the sender with the signed-in user.|Messages|History|Socket|201 Created|{"id":108,"clientId":"m8","seq":42}|Message saved · 42|Connection lost|The write succeeds but the phone disconnects before the acknowledgement arrives.|Reconnect with the last seen sequence, request newer messages and merge by ID. Reuse m8 on retry.|Drop the acknowledgement and resend m8. Assert one stored row and one visible bubble.
Persist|a>d d<a|UNIQUE(sender, clientId)|Give the message a sequence|Store the content with sequence 42. A repeated m8 returns the original message ID 108 rather than inserting a copy.
Push|a~w w<a|publish(room7, 42)|Deliver to connected peers|The socket service looks up active room connections. A successful publish confirms dispatch, while each recipient reports its own delivery status.
@Catch up|c>g g>a a>d d<a a<g g<c|GET /rooms/7/messages?after=41|Fill an offline gap|An offline friend reconnects with sequence 41. The server returns message 42 from history and the app merges it with any simultaneous push.
#Load more|Home feed · last post P20|Keep the last cursor and ignore a second scroll event while a page is loading.|GET /api/feed?after=C20|cursor=C20, limit=3|Resolve the viewer and exclude private or blocked posts before returning results.|Feed|Posts|Ranker|200 OK|{"ids":["P21","P22","P23"],"next":"C23"}|Three posts appended|Stale cursor|A new post changes the order between requests. An offset could repeat P20.|Use a stable snapshot and a score plus ID cursor. Deduplicate by post ID during refresh.|Insert a post between page requests. Check that the two pages have no IDs in common.
Select|a>d d<a|viewer 7 · snapshot S1|Collect candidates|Find posts by followed accounts that are still visible to viewer 7. Retain a snapshot identifier while the reader scrolls.
Rank|a>w w<a|score DESC, id DESC|Break score ties|Rank candidates using the snapshot scores. A unique post ID fixes the order of posts with identical scores.
Slice|a>d d<a|after C20 · limit 3|Construct the next page|Read the three rows immediately after the cursor. Encode the final score, ID and snapshot in C23 for the next scroll.
#Play video|Lesson 8 · automatic quality|Start a buffer and show a spinner until enough media is available for decoding.|GET /api/videos/8/playback|video=8|Verify viewing rights and grant a short-lived media session for video 8.|Playback|Catalogue|CDN|200 OK|{"manifest":"v8.m3u8","segmentSec":4}|Player ready · auto quality|Segment missing|The requested segment is unavailable at the current edge. The buffer starts to drain.|Retry the same time range from another eligible source or lower rendition. Resume at the same playback position.|Drop segment 12 at high quality and verify the fallback continues at second 44.
Locate|a>d d<a|video 8 · encoded|Find available tracks|The catalogue points to renditions created during upload. Each uses the same four-second time boundaries.
Manifest|a>w w<a|360p / 720p / 1080p|Prepare the playlist|The edge serves a playlist with bitrate and segment references. The player can switch renditions without requesting the entire file.
@Buffer|c>w w<c|GET /720p/12.m4s|Download four seconds|A 1 MB segment arriving in two seconds suggests roughly 4 Mb/s of throughput. The player adds four seconds of media to its buffer.
@Adapt|c>w w<c|720p → 360p|Respond to slow delivery|If that same segment takes six seconds, the buffer loses ground. Request a smaller next segment and decode it at the next aligned boundary.
#Save progress|Lesson 4 · paused at 08:12|Capture the position on pause and keep the latest unsent update locally.|PUT /api/progress/4|{"seconds":492,"revision":6}|Confirm enrolment and check that the reported position is within this lesson.|Progress|Learning|Sync|200 OK|{"seconds":492,"revision":7}|Resume at 08:12|409 Conflict|A tablet submits an older position after a laptop has saved a newer revision.|Read the latest revision before merging. Ask which position to keep when the reader intentionally rewound.|Save from two devices in reverse order. Ensure the stale update cannot erase revision 7.
Compare|a>d d<a|expected revision = 6|Read the checkpoint|The server finds the student and lesson together. The current revision matches the version held by the player.
Save|a>d d<a|492 seconds · revision 7|Advance the revision|Update the position only while revision 6 still matches. The next device must use revision 7.
@Resume|a~w w~c c>f|seekTo(492)|Continue on another screen|A sync event tells the second player to refresh. It converts 492 seconds into eight minutes and twelve seconds and offers Resume.
#Confirm transfer|Demo wallet A → B · 100 credits|Display both demo account names and require confirmation before submitting one transfer key.|POST /api/demo/transfers|{"from":"A","to":"B","credits":100,"key":"T8"}|Check control of the source wallet and validate a positive whole number of demo credits.|Transfer|Ledger|Receipts|201 Created|{"transfer":"T8","A":400,"B":300}|T8 complete · 400 credits left|Repeat submission|A delayed reply causes the same confirmation to be submitted twice.|Look up T8 with its original account and amount. Return the stored result for an identical request.|Replay T8 and verify that A plus B still equals 700 and only two ledger entries exist.
Lock|a>d d<a|A = 500 · B = 200|Read consistent balances|In this classroom simulation the transaction locks both wallet records in a consistent order and checks the spendable amount.
Post|a>d d<a|A −100 · B +100|Commit paired entries|Write a debit and matching credit with T8. A failure before commit rolls both back. Together the balances still total 700.
Receipt|a~w|receipt(T8)|Prepare the confirmation|After commit, a receipt service references the saved transfer. A failed receipt can be regenerated without moving credits again.
#Open chart|Demo clinic · record C4|Keep the chart hidden while the session and care-team relationship are checked.|GET /api/demo/charts/C4|chart=C4, section=summary|Verify the clinician’s session, clinic and permission for this specific synthetic record.|Charts|Records|Policy|200 OK|{"chart":"C4","section":"summary","visits":2}|C4 · two demo visits|401 Unauthorized|The clinician’s session expires while the chart is open. No new record data should be returned.|Hide the previous result, renew sign-in and repeat the permission check before loading the chart.|Expire the session and confirm the next call returns no chart fields and makes no chart read.
Policy|a>w w<a|assigned team → allowed|Check the relationship|A valid clinician account alone is insufficient. The policy service confirms assignment to the relevant care team.
Read|a>d d<a|SELECT visit_count WHERE chart = C4|Limit the returned fields|Fetch only the summary needed by this view. Other sections use separate access decisions.
Audit|a>d d<a|actor · chart · read · outcome|Record the access|Log the access decision with a timestamp and record reference. Keep the chart body out of operational logs.
#Open pull request|Feature branch · commit 7ac|Show the proposed base branch, head commit and changed files before creating the review.|POST /api/repos/8/pulls|{"base":"main","head":"7ac"}|Confirm repository access, source ref visibility and permission to create a review.|Review|Git refs|Diff|201 Created|{"pull":18,"head":"7ac","checks":"pending"}|Pull request 18 · checks pending|Check failed|A test fails for commit 7ac. The review stays open but the merge remains blocked.|Show the failed assertion. Push a corrected commit and run checks against its exact ID.|Report a passing check for an older commit and confirm the latest revision stays blocked.
Diff|a>d d<a a>w w<a|main…7ac|Compute the change set|Resolve the two references and find their common ancestor. Compare the proposed head against that ancestor for review.
Create|a>d d<a|PR 18 · head 7ac|Store the review|Attach discussion and requested reviewers to pull request 18. Save the precise head SHA being reviewed.
Queue|a~q|checks.requested(7ac)|Schedule the build|Publish a job that refers to the immutable commit. Return the review immediately so the developer can read it during the build.
@Checks|q~r r>a a>d a~g g~c|7ac · tests passed|Report the check result|A runner builds the checked-out revision and reports its test result. The review UI refreshes the merge conditions for that revision.
#Upload file|report.pdf · 24 MB|Split the file into three 8 MB chunks. Show progress by confirmed bytes, not bytes selected.|POST /api/uploads|{"name":"report.pdf","bytes":24000000}|Check folder access and remaining quota. Issue permission only for this upload.|Uploads|Files|Objects|201 Created|{"upload":"U8","parts":3}|U8 ready · 0 of 3 parts|Connection lost|Two chunks finish before the network disappears. Sending the file again would waste 16 MB.|Ask which parts U8 already contains. Verify fingerprints and send only the missing third part.|Interrupt after 16 MB, reconnect and verify exactly one assembled file with the original checksum.
Start|a>d d<a|U8 · pending|Create a resumable session|Record ownership, target size and expected chunk count. No completed file is visible yet.
Grant|a>w w<a|parts 1–3 authorized|Prepare part destinations|Object storage prepares short-lived upload destinations. The browser can send bytes directly to the storage service.
@Chunks|c>w w<c c>w w<c c>w w<c|8 + 8 + 8 = 24 MB|Transfer the chunks|Each part receives a checksum and confirmation. The browser remembers these acknowledgements so a retry can skip completed parts.
@Finish|c>g g>a a>w w<a a>d d<a a<g g<c|U8 complete · 24 MB|Publish the file|The API verifies the parts and asks storage to assemble them. Only after confirmation does it mark the file ready and refresh the folder.
#Ask question|“When does the library close?”|Create a pending response and keep the original question visible while evidence loads.|POST /api/answers|{"question":"When does the library close?"}|Restrict retrieval to documents the reader can access. Limit the request size and generation budget.|Assistant|Passages|Model|200 OK|{"stream":"S8","source":"Handbook §3"}|Receiving answer · Handbook §3|Weak evidence|The retrieved passage is about holiday dates and cannot answer the opening-hours question.|Ask for the branch or date and retrieve again. State when no reliable answer is available.|Remove the hours page and verify the assistant declines to invent a closing time.
Retrieve|a>d d<a|top matches · handbook §3|Find relevant evidence|The retrieval layer compares the question with indexed passages. The demo handbook lists a weekday closing time of 6 pm.
Compose|a>w|question + permitted excerpt|Build the model input|Send the relevant excerpt with its source and a request to ground the answer in the supplied passage.
@Stream|w~a a~g g~c|“On weekdays … at 6 pm.”|Render the answer progressively|The service forwards generated text in chunks. The browser appends each chunk to the same pending answer and marks it complete at the end.
@Sources|a>d d<a a<g g<c|Handbook §3 · weekdays|Attach a source|The server returns the citation for the paragraph used. The reader can compare the answer with the original hours and see its weekday limitation.
`


const moreStories=`
#Enrol in course|CS301 · 1 seat remaining|Select one section and show its schedule beside the student’s existing classes.|POST /api/enrolments|{"section":"CS301-A","term":"T2"}|Use the authenticated student ID and verify that registration is open for this term.|Enrolment|Roster|Timetable|201 Created|{"section":"CS301-A","seat":30}|Enrolled · seat 30|409 Conflict|A second student requests the final seat before the page refreshes.|Return the latest capacity and offer the waitlist. Do not confirm a seat until the transaction commits.|Send concurrent requests for seat 30 and verify one enrolment and one waitlist offer.
Check|a>w w<a|Tuesday 10:00 · free|Check for clashes|Compare the new class against the current term timetable and verify completed prerequisites.
Commit|a>d d<a|29 / 30 → 30 / 30|Claim a seat|Lock the section, check capacity and insert a unique student-section pair. Commit the new count with the enrolment.
@Calendar|a~w w~c|CS301-A added|Refresh the schedule|A confirmed enrolment creates a timetable entry. Refreshing the student dashboard reads the same roster ID.
#Shorten link|https://library.example/catalogue/42|Validate a web URL and separate the optional alias from the destination.|POST /api/links|{"alias":"read42","target":"https://library.example/catalogue/42"}|Check permission to reserve this alias. Apply the service’s accepted URL scheme and destination rules.|Links|Mappings|Cache|201 Created|{"short":"/r/read42"}|Copy /r/read42|409 Alias taken|A different destination already owns the requested alias. A new mapping would break an existing link.|Preserve the old mapping and offer a new short key. Retry creation using a unique constraint.|Create two destinations with the same alias. Verify that the first mapping still resolves correctly.
Reserve|a>d d<a|UNIQUE(short_key)|Claim read42|Insert the alias and destination together. The database decides whether the alias is free even if two requests arrive simultaneously.
Cache|a>w w<a|read42 → catalogue/42|Cache the destination|Keep a temporary copy for frequent redirects. Invalidate it whenever the owner edits the target.
@Redirect|c>g g>a a>w w<a a<g g<c|302 Found · Location header|Follow the short URL|A visitor opens /r/read42. The service reads the cached destination and sends a redirect. The browser then requests the full URL.
#Hold seat|Film at 18:00 · seat B7|Highlight B7 as selected locally. Start a countdown only after receiving the server’s hold deadline.|POST /api/shows/9/holds|{"seat":"B7","key":"hold-7"}|Check the show, sale window and user’s active holds. Read the official price from the show record.|Booking|Seats|Payments|201 Created|{"hold":"H7","expiresIn":300}|B7 held · 05:00 remaining|409 Seat unavailable|A competing checkout requests B7 during the five-minute hold.|Return the seat map and suggest another available seat. An expiry job releases only an unpaid, unchanged hold.|Advance the test clock to the deadline. Verify a paid seat stays sold and an expired unpaid seat reopens.
Hold|a>d d<a|B7 · free → held|Lock one seat|Atomically claim the combination of show and seat. Record the owner and a server-side deadline five minutes away.
Timer|a~q|release H7 if unpaid|Schedule expiry|A delayed job carries the hold ID. When it runs, it must check the current status before making the seat available.
@Pay|c>g g>a a>w w<a|H7 · authorized|Check the hold again|A confirmation request verifies ownership and expiry before authorization. If the hold is no longer valid, void the authorization.
@Ticket|a>d d<a a>w w<a a>d a<g g<c|B7 · sold · ticket T7|Issue one ticket|Move H7 into payment processing, confirm capture and store a unique ticket. The expiry worker skips the sold seat.
#Publish correction|Article 17 · revision 4|Display the changed headline beside the current one. Keep an editable draft until publication succeeds.|PATCH /api/articles/17|{"headline":"Library opens Friday","revision":4}|Verify publishing rights and match the draft’s base revision to the current article.|Publisher|Articles|CDN|200 OK|{"article":17,"revision":5}|Revision 5 published|Stale headline|An edge location still holds the previous article even after publication.|Invalidate the old article and listing keys, retry failed purges and compare the returned revision with 5.|Warm the listing and detail caches before publishing. Check that both surfaces show the corrected headline.
Version|a>d d<a|revision 4 → 5|Preserve the previous article|Save the correction as revision 5 and update the live pointer in one transaction. Retain revision 4 for review.
Purge|a>w w<a|purge article:17 + news:list|Clear related copies|The headline appears on the article and the news index. Clearing only one key leaves inconsistent pages.
@Verify|c>w w<a a>d d<a a<w w<c|GET /news/17 · rev 5|Fetch the published page|A cache miss triggers a fresh fetch. The edge stores the corrected article and returns revision 5 to the browser.
#Refresh weather|Mysuru · latest station reading|Keep the last reading visible during refresh. Always display the observation time alongside the temperature.|GET /api/weather?station=MYS|station=MYS|Validate the station code and check the public read allowance before querying the station feed.|Weather|Readings|Sensor|200 OK|{"c":26,"observed":"13:40","zone":"IST"}|26 °C · observed 13:40 IST|Sensor offline|The newest sample is older than the dashboard’s ten-minute freshness window.|Label the reading as stale and show the last contact time. Retry later instead of displaying zero degrees.|Freeze the sensor clock for eleven minutes and confirm the stale badge appears with the original temperature.
Collect|a>w w<a|MYS · 26 °C · 13:40 IST|Receive a sample|The station publishes its timestamp, unit and measured value. The collector rejects malformed readings and disallows unknown station IDs.
Store|a>d d<a|UNIQUE(station, observed_at)|Keep one reading per timestamp|Store the sample in time order. Duplicate deliveries for 13:40 refer to one observation.
Latest|a>d d<a|ORDER BY observed_at DESC LIMIT 1|Check the reading’s age|At 13:42 the sample is two minutes old. Return its original time so a later refresh can show when it becomes stale.
#Share edit|Document 8 · “Plan” · revision 12|Render the local edit immediately. Keep a pending operation ID until the sync server acknowledges it.|POST /api/docs/8/operations|{"op":"A1","base":12,"insert":"New ","at":0}|Check editor permission and validate the operation against the referenced document version.|Sync|History|Merge|200 OK|{"revision":14,"text":"New Plan!"}|Saved · New Plan!|Concurrent edits|Two people change the same range from different document versions. Applying raw offsets can lose one person’s work.|Rebase against intervening operations. If the changes conflict semantically, retain both drafts for review.|Send the same pair of operations in opposite arrival orders and verify both editors converge.
History|a>d d<a|revision 13 · Plan!|Read intervening changes|Another editor already appended an exclamation mark. Revision 12 is no longer the latest snapshot.
Merge|a>w w<a|insert at 0 + append at 4|Transform the operation|The insertion precedes the existing text, while the other edit appends punctuation. Both can be kept in the merged document.
Save|a>d d<a|revision 14 · A1|Commit the merged version|Store the operation ID and the new revision together. A repeated A1 returns the existing result.
@Sync|a~q q~r r~c|revision 14 broadcast|Update collaborators|A live subscription delivers revision 14 to other editors. Each client reconciles any remaining local edits with the acknowledged version.
#Resume track|Track 12 · stopped at 01:24|Load the saved position and verify the track is still in the selected playlist.|GET /api/tracks/12/session|track=12|Check account access and current track availability for the listener’s region.|Player|Playlist|Audio CDN|200 OK|{"track":12,"offset":84}|Playing from 01:24|Track unavailable|A previously saved track is no longer playable in the current catalogue.|Disable playback for this item, explain availability and offer the next eligible track.|Remove track 12 from the playable set and confirm no audio URL is issued.
Position|a>d d<a|last position = 84 s|Read the listener’s bookmark|Look up the account and track together. A bookmark beyond the duration resets to the beginning.
Range|a>w w<a|segment 22 · 84–88 s|Locate the audio segment|With four-second segments, 21 complete segments precede second 84. Playback begins at the next one.
@Play|c>w w<c|GET segment 22|Buffer and decode|The player requests a bounded stream of audio, decodes it and advances the playback bar.
@Pause|c>g g>a a>d d<a|PUT position = 108|Save the new position|After another 24 seconds the listener pauses. Persist 108 seconds so another device can continue at 01:48.
#Scan item|Bin A3 · 17 units · barcode X8|Read the barcode once and give this physical scan a unique ID that survives offline retries.|POST /api/stock/movements|{"scan":"S9","bin":"A3","sku":"X8","delta":1}|Verify warehouse assignment, allowed bin and the operator’s permission to receive stock.|Inventory|Stock|Catalogue|201 Created|{"scan":"S9","onHand":18}|A3 · 18 units|Duplicate scan|A handheld scanner reconnects and resends S9 after the first update already committed.|Look up S9 and return its saved count. A genuinely new physical item gets a new scan ID.|Submit S9 twice and verify the count changes from 17 to 18 only once.
Lookup|a>w w<a|X8 → item 114|Resolve the barcode|The catalogue maps the scan to a stock item and its unit of measure. A carton and an individual unit must be counted differently.
Post|a>d d<a|17 + 1 = 18|Record one movement|Store S9 in a unique movement log and increment bin A3 in the same transaction. Preserve the operator and timestamp for reconciliation.
@Sync|a~q q~r r~c|bin A3 changed|Refresh other scanners|A stock event lets other devices refresh the displayed count. The persisted movement log remains authoritative.
#Book appointment|09:30 IST · 30 minutes|Display the selected time zone next to the appointment. Send an instant and the display zone together.|POST /api/appointments|{"start":"2027-01-05T04:00Z","minutes":30,"zone":"Asia/Kolkata"}|Confirm that the customer can book this provider and that the slot falls within published hours.|Scheduler|Bookings|Calendar|201 Created|{"booking":"B4","start":"04:00Z"}|Confirmed · 09:30–10:00 IST|409 Overlap|A new booking starts at 09:45 while the current appointment continues until 10:00.|Reject overlapping intervals and suggest the next free start at 10:00. Keep the viewer’s time zone on screen.|Try a 09:45 start and a 10:00 start. Only the second should fit beside the original slot.
Convert|a>w w<a|09:30 IST = 04:00 UTC|Normalize the appointment|Convert the local appointment to an instant. The stored zone still matters when formatting reminders.
Check|a>d d<a|existing.start < end AND existing.end > start|Protect the interval|Enforce the overlap rule in a transaction or database constraint. Half-open intervals allow back-to-back appointments.
@Invite|a~q q~r r>w|B4 · calendar invite|Send the confirmation|A background task creates an invitation referencing B4. Retrying the task updates the same calendar event.
#Scan receipt|Lunch receipt · ₹350|Attach the receipt image to a draft. Keep every extracted field editable before final submission.|POST /api/expense-drafts|{"receipt":"image-R4","currency":"INR"}|Verify ownership of the uploaded receipt and limit accepted document size and format.|Expenses|Drafts|OCR|201 Created|{"draft":"E4","paise":35000,"review":true}|Review ₹350 before saving|Invalid amount|A faint decimal point makes the parser unsure whether the total is ₹35 or ₹350.|Keep the item in draft state and ask the user to compare the extracted amount to the receipt.|Return an ambiguous total from a fake parser. Confirm that no expense enters the monthly sum without approval.
Parse|a>w w<a|TOTAL 350.00|Extract text from the image|The OCR service returns text with confidence values. Extract the total line separately from taxes and subtotals.
Draft|a>d d<a|350.00 INR → 35000 paise|Save a reviewable draft|Convert the amount to an integer minor unit to avoid floating-point rounding. Keep the original document reference for review.
@Approve|c>g g>a a>d d<a a<g g<c|POST /expense-drafts/E4/confirm|Add the approved expense|After the user checks the amount, create one expense linked to E4. The dashboard adds ₹350 to the month total.
#Upload photo|garden.jpg · 4 MB|Show a local preview and a processing badge. Keep the original image separate from the thumbnail URL.|POST /api/photos|{"object":"garden.jpg","width":320}|Check photo ownership, supported image type and bounded dimensions before scheduling work.|Gallery|Photos|Objects|202 Accepted|{"photo":"P8","status":"processing"}|P8 processing · preview visible|Resize failed|A worker stops after saving the thumbnail but before marking the job complete.|Retry using the same output key and verify the image exists before publishing its URL.|Stop a worker after upload. Verify a second attempt produces one visible thumbnail.
Record|a>d d<a|P8 · original saved|Register the original|The original already reached object storage. Create a record linking the owner, object key and desired thumbnail width.
Queue|a~q|resize(P8, 320)|Schedule background work|Send the photo ID and dimensions through a durable job queue. The HTTP request can return before decoding starts.
@Resize|q~r r>w w<r r>w|P8/320.webp|Generate a thumbnail|A worker downloads the original, preserves aspect ratio and uploads a smaller WebP object. A deterministic output key makes retries safe.
@Refresh|r>a a>d a~g g~c|P8 · ready|Replace the placeholder|Update the status and notify the gallery. The browser swaps its temporary preview for the new thumbnail.
#Send alert|Course update · 3 subscribers|Preview the alert and selected audience. Give the campaign an ID that can be reused on retry.|POST /api/campaigns|{"campaign":"C9","topic":"course-8"}|Check publishing rights for the course and apply current subscriber preferences before dispatch.|Dispatch|Inbox|Provider|202 Accepted|{"campaign":"C9","queued":3}|Three alerts queued|Acknowledgement lost|The provider accepted a delivery but its response never reached the worker.|Reconcile the provider’s delivery reference and reuse a recipient-specific key where supported. Keep uncertain deliveries pending.|Replay the delivery event twice for one recipient and verify a single inbox entry.
Select|a>d d<a|3 active subscriptions|Choose recipients|Filter out users who opted out and collapse duplicate subscriptions for the same channel.
Fan out|a~q|C9-U1 · C9-U2 · C9-U3|Create separate deliveries|Each recipient gets an independent job. One slow delivery does not hold up the remaining recipients.
@Send|q~r r>w w<r|provider accepted C9-U1|Dispatch one notification|The worker checks the delivery key before sending. Provider acceptance and user acknowledgement are different states.
@Track|r>a a>d a~g g~c|3 accepted · 0 pending|Update delivery counts|Persist each outcome and aggregate by campaign. The dashboard shows accepted messages separately from opened messages.
#Search catalogue|Query “blue notebook”|Debounce typing and cancel an older request when the query changes. Keep the current search term beside results.|GET /api/search?q=blue%20notebook|q=blue notebook, limit=3|Validate query length and restrict candidate documents to the viewer’s catalogue.|Search|Index|Ranker|200 OK|{"hits":["B4","B7","B9"],"total":3}|Three matching notebooks|Outdated index|A removed product still appears in a search because the indexing worker has fallen behind.|Filter unavailable IDs against current records, replay the missing change and refresh the affected index entry.|Delete B7, delay indexing and verify a stale search result cannot open an unavailable item as purchasable.
Analyze|a>d d<a|blue ∩ notebook = 3 hits|Find candidate documents|The inverted index holds document IDs for each term. Intersect the two lists to find items containing both words.
Rank|a>w w<a|B4 0.94 · B7 0.82 · B9 0.76|Order the matches|A title match gets more weight than a description match. A stable ID breaks ties between equal scores.
@Render|c>f f<c|queryId = latestQueryId|Ignore an older response|The user might already be searching for another item. Apply this result only if its query ID matches the current input.
`


const journeys=(stories+moreStories).trim().split(/^#/m).filter(t=>t.trim()).map((raw,index)=>{
 const [head,...data]=raw.trim().split('\n'),[action,initial,client,endpoint,request,access,service,storeName,partner,status,answer,view,error,repair,recovery,assertion]=head.split('|')
 const [name,,, ,goal,risk]=projects[index],steps=[]
 const actors={c:['Browser','laptop','sand',initial],f:['Frontend','code-xml','mint',client],g:['Gateway','network','gold',endpoint],s:['Access','shield-check','mint',access],a:[service,'server','blue',goal],d:[storeName,'database','purple','The application reads or writes '+storeName.toLowerCase()+' data here.'],w:[partner,['credit-card','settings','network','radio','list-ordered','cloud','refresh-cw','file-text','shield-check','git-branch','hard-drive','sparkles','clock','zap','shopping-cart','cloud','activity','workflow','cloud','book-open','clock','scan-search','hard-drive','send','list-ordered'][index],'orange','This component handles the '+partner.toLowerCase()+' part of the workflow.'],q:['Queue','mail','gold','Stores pending work until a consumer accepts it.'],r:['Worker','settings','green','Handles work outside the original HTTP request.'],x:['Tests','flask-conical','mint',assertion],j:['Build','package','purple','Bundle the verified frontend and service for staging.'],e:['Web host','globe','gold','Serve the page and static assets over HTTPS.']}
 const put=(group,cap,title,body,route,tag,screen,code='—',detail='')=>steps.push({group,cap,title,body,route,tag,screen,code,detail})
 const payload=endpoint+'\n'+request,method=endpoint.split(' ')[0],url=endpoint.split(' ')[1]
 put('Frontend','Open','Load the '+name.toLowerCase()+' screen',`The browser downloads HTML, CSS and JavaScript over HTTPS. The page starts with “${initial}”. The user’s goal is to ${goal[0].toLowerCase()+goal.slice(1)}.`,'c>e e<c','HTML + CSS + JavaScript',initial,'200','Keep the page download separate from the application request. Watch the first response return to the browser.')
 const custom=data.map(line=>line.split('|'))
 function emit(row,group,screen,code){
 let [cap,route,tag,title,body]=row
 put(group,cap.replace('@',''),title,body,route,tag,screen,code)
 }
 for(const row of custom.filter(r=>['Browse','Basket','Menu'].includes(r[0])))emit(row,'Frontend',initial,'200')
 put('Frontend','Input',action,client,'c>f',action,initial,'—','The frontend gives immediate feedback. A server response will determine the final state.')
 put('Request','Send',`Send the ${method} request`,`${method==='GET'?'The browser encodes the selection in the URL.':'The frontend serializes the submitted fields as JSON.'} The gateway matches the HTTP method and path to the ${service} service. Inspect the transfer to read the example values.`,'f>g',endpoint,'Waiting for '+service,'—',request)
 put('Request','Access','Check access and inputs',access,'g>s s<g','Access allowed','Checking request','—','The diagram follows an allowed request. A rejected caller receives an error before this operation runs.')
 put('Request','Route',`Enter the ${service} handler`,`The gateway forwards the verified context and input to ${service}. The handler separates transport fields from the business operation. ${goal}.`,'g>a',`${method} ${url.split('?')[0]}`,'Processing…','—',request)
 for(const row of custom.filter(r=>!r[0].startsWith('@')&&!['Browse','Basket','Menu'].includes(r[0])))emit(row,'Backend','Processing…','—')
 put('Response','Reply',`Return ${status}`,`The service serializes its result. The gateway passes the response back to the frontend. ${status.startsWith('202')?'The job has been accepted. Its final outcome will arrive separately.':status.startsWith('201')?'The response identifies the newly created resource.':'The client can now read the returned data.'}`,'a<g g<f',status,'Receiving data',status.split(' ')[0],answer)
 put('Response','Render','Update the visible screen',`The frontend reads the response, clears its loading indicator and renders “${view}”. The browser updates the affected elements. The initial page stays loaded.`,'f<c','Render result',view,status.split(' ')[0],answer)
 for(const row of custom.filter(r=>r[0].startsWith('@')))emit(row,'Follow-up',row[3],'—')
 const fault=[
 'g>a a>d d!a a!g g!c','r!a a!g g!c','a>d d!a a!g g!c','c>g g>a a>d d<a a!g','c>g g>a a>d d!a a!g g!c','c>w w!c','c>g g>a a>d d!a a!g g!c','c>g g>a a>d d<a','c>g g>s s!g g!c','q~r r!a a!g g!c','c>w w!c','a>d d!a','a>d d!a a!g g!c','a>d d!a a!g g!c','a>d d!a a!g g!c','c>w w!c','a>w w!a','c>g g>a a>d d!a','a>d d!a a!g g!c','c>g g>a a>d d<a','a>d d!a a!g g!c','a>w w!a','q~r r>w w<r r!a','q~r r>w w!r','a>d d!a'
 ][index]
 const fix=['a>d d<a a<g g<c','r~a a~g g~c','a>w w<a a>d','c>g g>a a>d d<a a<g g<c','a>d d<a a<g g<c','c>w w<c','c>g g>a a>d d<a a<g g<c','d<a a<g g<c','c>g g>s s<g g>a','q~r r>a a~g g~c','c>w w<c c>w','a<g g<c','a<g g<c','a>d d<a','a>d d<a a<g g<c','a>w w<a','a>d d<a a<g g<c','a>w w<a a>d','a<g g<c','a<g g<c','a>w w<a a<g g<c','a>d d<a a<g g<c','q~r r>w w<r r>a','r>w w<r r>a','a~q q~r r>d'][index]
 put('Failure case','Failure',error,repair,fault,error,error,/^\\d/.test(error)?error.slice(0,3):'—','Alternate scenario. This branch explores '+risk+' separately from the successful run.')
 put('Failure case','Recover','Recover safely',recovery,fix,fixes[index],'Recovery path','—',`The design protects against ${risk}.`)
 put('Engineering','Test','Test the edge case',assertion,'x>a a>d d<a a<x','Integration test · isolated data','Test environment','—','Run this check against controlled fixtures before releasing the change. The animation illustrates the test plan.')
 put('Engineering','Release','Ship and monitor',`Build the ${name.toLowerCase()} client and service from the same reviewed revision. Run the test in staging, then release to a small group. Track ${error.toLowerCase()} events alongside completion rates. Roll back if failures rise.`,'x>j j>e j>a c>e e<c','Build → staging → release','Release review','—',`Check the production journey from “${action}” to “${view}”.`)
 const pos={c:[89,231,.65],f:[240,145,.69],g:[381,224,.7],s:[372,69,.64],a:[535,146,.71],d:[677,236,.65],w:[669,56,.65],q:[489,322,.61],r:[265,318,.65]}
 let visible=new Set(),links=new Set()
 steps.forEach((s,i)=>{
 const current=[...new Set(s.route.replace(/[^a-z]/g,''))]
 let slots={...pos}
 if(s.route.includes('r~c')){visible.clear();links.clear()}
 if(s.group==='Follow-up'&&s.route.split(' ').some(e=>e.includes('w')&&e.includes('c'))){visible.clear();links.clear()}
 if(i===0||s.cap==='Basket'||s.cap==='Input'){visible.clear();links.clear()}
 if(s.group==='Engineering'||s.group==='Failure case'&&s.cap==='Failure'||i==1){visible.clear();links.clear()}
 if(i==0)slots={c:layouts.two[0],e:layouts.two[1]}
 if(s.cap==='Test')slots={x:layouts.three[0],a:layouts.three[1],d:layouts.three[2]}
 if(s.cap==='Release')slots={x:[92,213,.75],j:[285,125,.76],a:[482,63,.73],e:[473,239,.74],c:[656,318,.69]}
 current.forEach(k=>visible.add(k))
 if(s.cap!=='Access')visible.delete('s')
 if(s.cap==='Access'||current.includes('s'))visible.add('s')
 if(!current.includes('q')&&!current.includes('r')){visible.delete('q');visible.delete('r')}
 if(visible.has('r')&&!visible.has('s')){
 slots.r=[397,58,.64]
 if(visible.has('q'))slots.q=[220,55,.59]
 if(visible.has('f'))slots.f=[234,166,.63]
 }
 const keys=[...visible]
 if(keys.length==2&&i!==0)keys.forEach((k,j)=>slots[k]=layouts.two[j])
 if(s.cap=='Verify'&&index===15)slots={c:[90,224,.67],w:[270,126,.78],a:[465,224,.78],d:[660,125,.72]}
 if(keys.length===3)keys.forEach((k,j)=>slots[k]=layouts.three[j])
 if(s.cap=='Resume'&&index===6)slots={a:[90,224,.67],w:[270,126,.78],c:[465,224,.78],f:[660,125,.72]}
 if(s.route.includes('r~c'))keys.forEach((k,j)=>slots[k]=layouts.four[j])
 if(index===24&&s.cap==='Recover')slots.r=[684,75,.68]
 if((s.cap=='Browse'||s.cap=='Menu')&&keys.length==4)keys.forEach((k,j)=>slots[k]=layouts.four[j])
 s.nodes=keys.join('');s.coords=keys.map(k=>slots[k])
 for(let leg of s.route.split(' '))links.add([leg[0],leg[2]].sort().join(''))
 s.idle=[...links].filter(([k,l])=>visible.has(k)&&visible.has(l))
 s.payload=s.cap=='Send'||s.cap=='Route'?payload:s.cap=='Reply'||s.cap=='Render'?status+'\n'+answer:s.tag+(s.detail?'\n'+s.detail:'')
 })
 return {name,actors,steps,endpoint,goal,initial,action,view,index}
})


let currentProject=null,projectStep=0,autoProject=false,projectUrl=''
function storyURL(n,i){return `#/projects/${n+1}/${i+1}`}
function goStage(i,auto=false){
 if(i<0||i>=currentProject.steps.length)return
 autoProject=auto
 projectUrl=storyURL(currentProject.index,i)
 if(auto)location.replace(projectUrl)
 else location.hash=projectUrl
}
function tourSwitch(){
 if(!currentProject)return
 const el=$('[data-walk="auto"]')
 if(el)el.innerHTML=icon(autoProject?'pause':'play',14)+(autoProject?'Stop walkthrough':projectStep===currentProject.steps.length-1?'Play again':'Play walkthrough')
}
function viewStory(p,index){
 const refresh=p!==currentProject||!$('.journey')
 currentProject=p;projectStep=index
 const s=p.steps[index],total=p.steps.length,last=index===total-1
 if(refresh){
 $('main').className='learn journey'
 $('main').innerHTML=`<div class="shade" data-action="menu"></div>
 <aside><div class="course">${icon('layers',17)} Project steps<button class="menu" data-action="menu" aria-label="Close menu">${icon('x')}</button></div>
 <a href="#/projects" class="labs-link">${icon('folder-open',15)}All 25 projects</a>
 <div class="tree journey-list">${p.steps.map((v,i)=>(p.steps[i-1]?.group!=v.group?`<h3>${v.group}</h3>`:'')+`<a href="${storyURL(p.index,i)}" data-index="${i}"><span>${pad(i+1)}</span>${esc(v.title)}</a>`).join('')}</div>
 <a class="challenge panel" href="#/projects/${p.index+1}/challenge">${icon('settings',16)} Build it yourself</a></aside>
 <article class="sheet panel"><div class="head"><a class="crumb" href="#/projects">Real-world projects / ${pad(p.index+1)} of 25</a><div class="headline"><h1>${p.name}</h1><div class="pills"><span>${icon('list-ordered',12)}${total} steps</span><span>Full stack</span></div></div><p>${p.goal}.</p></div>
 ${board()}<section class="timeline panel"></section></article>
 <section class="rail"><div class="guide panel"><div class="topline"></div><div class="guide-copy" aria-live="polite"></div><div class="foot"></div></div><section class="screen panel"></section></section>`
 }
 const list=$('.journey-list')
 list.querySelectorAll('a').forEach((el,i)=>{el.classList.toggle('chosen',i==index);el.classList.toggle('visited',i<index);el.setAttribute('aria-current',i===index?'step':'false')})
 const active=list.querySelector('.chosen')
 if(active.offsetTop+active.offsetHeight>list.scrollTop+list.clientHeight||active.offsetTop<list.scrollTop)list.scrollTop=Math.max(0,active.offsetTop-80)
 $('.timeline').innerHTML=`<div class="timeline-title">Project walkthrough<span>Step ${index+1} of ${total}</span></div><div class="strip"><div class="markers" style="--n:${total};--pct:${100*index/(total-1)}%">${p.steps.map((v,i)=>`<button data-frame="${i}" ${i===index?'aria-current="step"':''} class="${i<index?'past':''}" title="${esc(v.title)}"><b>${i+1}</b><span>${v.cap}</span></button>`).join('')}</div></div>`
 let marker=$('.timeline [aria-current=step]'),strip=$('.strip')
 strip.scrollLeft=marker.offsetLeft-(strip.clientWidth-marker.offsetWidth)/2
 $('.topline').innerHTML=`Step ${index+1} / ${total}<span class="pill ${s.cap=='Failure'?'danger':'success'}">${s.group}</span>`
 $('.guide-copy').innerHTML=`<div class="fresh"><h2>${esc(s.title)}</h2><p>${esc(s.body)}</p>${s.detail?`<div class="callout">${icon('lightbulb',22)}<div><small>${['Reply','Render'].includes(s.cap)?'Response':s.cap=='Send'||s.cap=='Route'?'Request data':'Key idea'}</small>${esc(s.detail)}</div></div>`:''}<h3>Trace this step</h3><ol class="hoplist">${s.route.split(' ').map(r=>`<li>${p.actors[r[0]][0]} → ${p.actors[r[2]][0]}</li>`).join('')}</ol></div>`
 $('.guide-copy').scrollTop=0
 $('.foot').innerHTML=`<button class="tour" data-walk="auto"></button><div class="actions"><button data-walk="prev" ${index?'':'disabled'}>${icon('arrow-left',13)}Back</button><button class="chosen" data-walk="next">${last?'Try the challenge':'Next: '+p.steps[index+1].cap}${icon('arrow-right',14)}</button></div><a class="all-projects" href="#/projects">All projects</a>`
 tourSwitch()
 $('.screen').innerHTML=`<h3>${icon('monitor',14)} ${s.group=='Engineering'?'Environment':'App preview'}</h3><div class="screen-value">${esc(s.screen)}</div>${index===0?`<button data-walk="next" class="raised">${esc(p.steps[1].cap==='Browse'?'View product':p.steps[1].cap==='Menu'?'View menu':p.action)}</button>`:`<code>${esc(s.tag)}</code>`}`
 draw(s,'journey',[['Stage',s.cap,'layers'],['HTTP',s.code,'activity'],['Hops',s.route.split(' ').length,'send']])
 if(autoProject)duration=Math.max(4400,duration+1300)
 document.title=p.name+' · '+s.title+' · Full Stack Architecture'
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-walk],[data-frame]')
 if(!el||!currentProject)return
 let op=el.dataset.walk
 if(op=='auto'){
 autoProject=!autoProject
 if(autoProject){
 paused=false;reduce=false
 if(projectStep===currentProject.steps.length-1)return goStage(0,true)
 duration=Math.max(4400,events.at(-1).start+events.at(-1).time+2100)
 replay()
 }
 tourSwitch()
 }else if(op=='next'&&projectStep===currentProject.steps.length-1)location.hash=`#/projects/${currentProject.index+1}/challenge`
 else goStage(op?projectStep+(op=='next'?1:-1):Number(el.dataset.frame))
})

