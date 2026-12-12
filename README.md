# Full Stack Architecture

[Open the course](https://full-stack-architecture.vercel.app) · [Explore projects](https://full-stack-architecture.vercel.app/#/projects) · [Try a lab](https://full-stack-architecture.vercel.app/#/studio) · [Practice](https://full-stack-architecture.vercel.app/#/practice)

Follow a browser click through a frontend, a gateway, application services and storage. Pause an animated diagram to inspect one transfer, then see how a failed operation changes the response.

**39 modules · 252 lessons · 25 project walkthroughs · 369 project steps**

This branch contains the standalone browser edition maintained by **@the.suryaputraa**. The main branch contains a separate Fullstack Universe application. Keep this branch independent. Merging its complete file tree into main would replace the existing app.

## A first session

1. Open [Request journey](https://full-stack-architecture.vercel.app/#/request-journey/1). Follow the moving packet and compare the outgoing request with the return path.
2. Try [Click to render](https://full-stack-architecture.vercel.app/#/studio/fetch). Identify the point where the browser has data but still needs to update the screen.
3. Open [E-commerce](https://full-stack-architecture.vercel.app/#/projects/1). Select **Play walkthrough** or move one step at a time. Use **Inspect** to read the sample data. Click a component to see its role.
4. Jump to the conflict step. Predict what the second buyer should see when two customers try to buy the last pair of headphones.
5. Choose [Build it yourself](https://full-stack-architecture.vercel.app/#/projects/1/challenge) to assemble a path and test a design choice.

### Worked example — the last item in stock

The catalogue shows one unit of H42 for ₹2,499. The cart holds a SKU and quantity. The service must check availability again because another buyer may have submitted an order since the page loaded.

```mermaid
sequenceDiagram
    participant UI as Browser
    participant API as Checkout service
    participant DB as Inventory
    participant Pay as Payments
    UI->>API: Submit H42, quantity 1, key buy-81
    API->>DB: Reserve one unit if available
    alt Reservation succeeds
        DB-->>API: Order O81 pending
        API->>Pay: Authorize 249900 paise
        Pay-->>API: Authorized
        API->>Pay: Capture for O81
        Pay-->>API: Paid
        API->>DB: Confirm order
        API-->>UI: 201 Created
    else Last unit already reserved
        DB-->>API: No matching row
        API-->>UI: 409 Conflict
    end
```

The diagram simplifies the path. In the animation, inspect the gateway, the receipt worker and the UI update separately. The conditional stock update addresses contention. The operation key identifies a retry of the same checkout. These solve different problems.

## Learning map

Each link opens the first lesson in its module. Start with the browser and network, continue through services and data, then use the testing and operations modules to evaluate trade-offs.

<details>
<summary>All 39 modules and lesson counts</summary>

| # | Module | Lessons |
|---:|---|---:|
| 1 | [Foundations](https://full-stack-architecture.vercel.app/#/request-journey/1) | 3 |
| 2 | [Computer basics](https://full-stack-architecture.vercel.app/#/study-cpu-instructions/1) | 8 |
| 3 | [Internet basics](https://full-stack-architecture.vercel.app/#/study-internet-routing/1) | 8 |
| 4 | [Frontend](https://full-stack-architecture.vercel.app/#/render/1) | 3 |
| 5 | [Layout and accessibility](https://full-stack-architecture.vercel.app/#/study-semantic-html/1) | 8 |
| 6 | [JavaScript runtime](https://full-stack-architecture.vercel.app/#/study-javascript-engine/1) | 8 |
| 7 | [Browser storage](https://full-stack-architecture.vercel.app/#/study-cookies/1) | 8 |
| 8 | [React engineering](https://full-stack-architecture.vercel.app/#/study-props/1) | 8 |
| 9 | [Rendering strategies](https://full-stack-architecture.vercel.app/#/study-csr/1) | 8 |
| 10 | [Browser & network](https://full-stack-architecture.vercel.app/#/dns/1) | 3 |
| 11 | [Backend](https://full-stack-architecture.vercel.app/#/routing/1) | 3 |
| 12 | [Server runtime](https://full-stack-architecture.vercel.app/#/study-node-js-runtime/1) | 8 |
| 13 | [API contracts](https://full-stack-architecture.vercel.app/#/rest/1) | 3 |
| 14 | [API formats](https://full-stack-architecture.vercel.app/#/study-soap/1) | 8 |
| 15 | [API design](https://full-stack-architecture.vercel.app/#/study-crud/1) | 8 |
| 16 | [Databases](https://full-stack-architecture.vercel.app/#/sql/1) | 3 |
| 17 | [Relational design](https://full-stack-architecture.vercel.app/#/study-primary-keys/1) | 8 |
| 18 | [Storage engines](https://full-stack-architecture.vercel.app/#/study-postgresql/1) | 8 |
| 19 | [Distributed data](https://full-stack-architecture.vercel.app/#/study-acid-properties/1) | 8 |
| 20 | [Data delivery](https://full-stack-architecture.vercel.app/#/pagination/1) | 3 |
| 21 | [Auth & security](https://full-stack-architecture.vercel.app/#/auth/1) | 3 |
| 22 | [Identity](https://full-stack-architecture.vercel.app/#/study-registration/1) | 8 |
| 23 | [Application safety](https://full-stack-architecture.vercel.app/#/study-cors/1) | 8 |
| 24 | [Reliability](https://full-stack-architecture.vercel.app/#/limits/1) | 3 |
| 25 | [Background work](https://full-stack-architecture.vercel.app/#/jobs/1) | 3 |
| 26 | [Testing](https://full-stack-architecture.vercel.app/#/unit/1) | 3 |
| 27 | [Test engineering](https://full-stack-architecture.vercel.app/#/study-jest-unit-tests/1) | 8 |
| 28 | [Quality labs](https://full-stack-architecture.vercel.app/#/study-load-testing-with-k6/1) | 8 |
| 29 | [Developer workflow](https://full-stack-architecture.vercel.app/#/study-linux-paths/1) | 8 |
| 30 | [Deployment](https://full-stack-architecture.vercel.app/#/ci/1) | 3 |
| 31 | [Containers](https://full-stack-architecture.vercel.app/#/study-docker-images/1) | 8 |
| 32 | [Cloud platforms](https://full-stack-architecture.vercel.app/#/study-aws-fundamentals/1) | 8 |
| 33 | [Release engineering](https://full-stack-architecture.vercel.app/#/study-infrastructure-as-code/1) | 8 |
| 34 | [Architecture patterns](https://full-stack-architecture.vercel.app/#/study-monolith/1) | 8 |
| 35 | [Distributed workflows](https://full-stack-architecture.vercel.app/#/study-event-driven-design/1) | 8 |
| 36 | [Observability](https://full-stack-architecture.vercel.app/#/study-application-logs/1) | 8 |
| 37 | [Reliability and cost](https://full-stack-architecture.vercel.app/#/study-throughput/1) | 8 |
| 38 | [AI applications](https://full-stack-architecture.vercel.app/#/study-tokens-and-context/1) | 8 |
| 39 | [Performance design](https://full-stack-architecture.vercel.app/#/study-critical-rendering-path/1) | 8 |
</details>

## Project directory

Every walkthrough combines an example user action, a request trace, a response, a failure and recovery case, a test and a release check. Use the timeline to revisit any step.

| Project | Design problem | Steps |
|---|---|---:|
| [E-commerce](https://full-stack-architecture.vercel.app/#/projects/1) | Reserve stock before confirming a purchase | 18 |
| [Food delivery](https://full-stack-architecture.vercel.app/#/projects/2) | Update the delivery estimate after pickup | 19 |
| [Ride booking](https://full-stack-architecture.vercel.app/#/projects/3) | Assign the nearest available driver | 15 |
| [Chat](https://full-stack-architecture.vercel.app/#/projects/4) | Deliver messages after reconnect | 14 |
| [Social feed](https://full-stack-architecture.vercel.app/#/projects/5) | Order posts using a stable cursor | 14 |
| [Video streaming](https://full-stack-architecture.vercel.app/#/projects/6) | Switch bitrate as bandwidth changes | 15 |
| [Learning platform](https://full-stack-architecture.vercel.app/#/projects/7) | Resume a lesson on another device | 14 |
| [Bank simulator](https://full-stack-architecture.vercel.app/#/projects/8) | Commit a debit and credit atomically | 14 |
| [Hospital portal](https://full-stack-architecture.vercel.app/#/projects/9) | Check permission before showing a record | 14 |
| [Git hosting](https://full-stack-architecture.vercel.app/#/projects/10) | Run checks on a proposed commit | 15 |
| [Cloud drive](https://full-stack-architecture.vercel.app/#/projects/11) | Resume a multipart file upload | 15 |
| [AI assistant](https://full-stack-architecture.vercel.app/#/projects/12) | Stream an answer with supporting sources | 15 |
| [Smart campus](https://full-stack-architecture.vercel.app/#/projects/13) | Enrol a student in an open course | 14 |
| [URL shortener](https://full-stack-architecture.vercel.app/#/projects/14) | Resolve a short key to its destination | 14 |
| [Ticket booking](https://full-stack-architecture.vercel.app/#/projects/15) | Expire an unpaid seat hold | 15 |
| [News publishing](https://full-stack-architecture.vercel.app/#/projects/16) | Publish a corrected article | 14 |
| [Weather dashboard](https://full-stack-architecture.vercel.app/#/projects/17) | Show the latest reading with a timestamp | 14 |
| [Document editor](https://full-stack-architecture.vercel.app/#/projects/18) | Merge edits from two participants | 15 |
| [Music streaming](https://full-stack-architecture.vercel.app/#/projects/19) | Resume playback from a saved position | 15 |
| [Warehouse](https://full-stack-architecture.vercel.app/#/projects/20) | Apply a barcode scan once | 14 |
| [Appointment planner](https://full-stack-architecture.vercel.app/#/projects/21) | Reserve an appointment across time zones | 14 |
| [Expense tracker](https://full-stack-architecture.vercel.app/#/projects/22) | Confirm a parsed receipt before saving | 14 |
| [Image gallery](https://full-stack-architecture.vercel.app/#/projects/23) | Generate thumbnails in the background | 15 |
| [Notifications](https://full-stack-architecture.vercel.app/#/projects/24) | Deliver an alert to each subscriber | 15 |
| [Search engine](https://full-stack-architecture.vercel.app/#/projects/25) | Rank results for a typed query | 14 |

## Practice and controls

| Area | Activity |
|---|---|
| [Database lab](https://full-stack-architecture.vercel.app/#/studio/database) | Compare a scan of one million records with an index and a cache hit. |
| [Code lab](https://full-stack-architecture.vercel.app/#/studio/code) | Change sample inputs and step through the calculation. |
| [Terminal](https://full-stack-architecture.vercel.app/#/studio/terminal) | Practice supported commands in a simulator. |
| [Debugging](https://full-stack-architecture.vercel.app/#/studio/debug) | Inspect symptoms and choose a fix. |
| [Scale lab](https://full-stack-architecture.vercel.app/#/studio/scale) | Examine how load changes the design. |
| [Interview](https://full-stack-architecture.vercel.app/#/interview) | Check understanding with assessment questions. |
| [Cheatsheets](https://full-stack-architecture.vercel.app/#/cheatsheets) | Review concepts between exercises. |

Use **Ctrl/⌘ + K** to search, arrow keys to step through a scene, **R** to replay, **Space** to pause or resume the animation and **Esc** to leave an expanded view. Shortcuts depend on focus. On narrow screens, open the menu for the step list and scroll below the diagram for the explanation.

## Run locally

The deployed files are also the editable source. No package installation, transpiler, API key or database is required. Use Git and Python 3 for the following commands.

```sh
git clone --single-branch --branch full-stack-architecture https://github.com/StratagemVX/fullstack-universe.git full-stack-architecture
cd full-stack-architecture
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

On Windows, use `py -3` in place of `python3`. Open [localhost](http://127.0.0.1:8080/) and stop the server with Ctrl+C.

## Implementation

The browser loads classic scripts in the order specified in the HTML. Hash navigation selects a lesson or project without a server round trip. Each step supplies named actors, a route and example data. The renderer turns each transfer into timed motion on an SVG scene. The guide highlights the active transfer.

| File | Responsibility |
|---|---|
| [index.html](dist/index.html) | Entry point, dialogs, footer and script order |
| [site.css](dist/site.css) | Responsive panels, theme, diagram and controls |
| [course.js](dist/course.js) · [atlas.js](dist/atlas.js) | Course definitions, module ordering and lesson data |
| [models.js](dist/models.js) | Lesson scenario generation |
| [stage.js](dist/stage.js) | Scene geometry, SVG components, packet movement and timing |
| [journeys.js](dist/journeys.js) | Project stories, per-step actors, inspector data and playback |
| [studio.js](dist/studio.js) | Labs, assessments, project catalogue and builder |
| [storage.js](dist/storage.js) · [app.js](dist/app.js) | Preferences, progress, navigation, search and input handling |
| [icons.js](dist/icons.js) · [stack.svg](dist/stack.svg) · [mono.woff2](dist/mono.woff2) | Icons, site mark and locally served typography |
| [tests/check.cjs](tests/check.cjs) | Dependency-free integrity check |
| [vercel.json](vercel.json) | Static deployment settings |

### Simulation boundaries and saved data

Requests, payment events, identity checks, database changes, terminal exercises and release actions are teaching models. They do not contact a bank, run a shell or provision infrastructure. Use fictional data. Timings illustrate execution order and should not be used as performance benchmarks.

Preferences, the last lesson, completed lessons, practice answers, scores and solved challenges use browser local storage with the `stack-` prefix. Different domains and browser profiles have separate progress. Clearing site data erases local progress. If storage is disabled, the app can run without persisting changes.

### Editing and testing

1. Keep existing lesson IDs stable so bookmarked links continue to work. Project URLs use one-based positions. Append projects to preserve old links.
2. Keep the project catalogue, stories, failure routes and challenge answers aligned by index. Give each actor coordinates and check each transfer in both directions.
3. Run the following from the repository root with Node.js 22 or later.

```sh
node tests/check.cjs
```

The check reads HTML assets, loads the scripts in a minimal context, checks lesson IDs, project ordering, coordinates, route endpoints and published counts. Update expected counts when intentionally expanding the course. It skips DOM rendering.

For browser QA, load a deep link directly, play and pause a walkthrough, inspect a transfer, open a challenge, switch themes and refresh. Check desktop and phone widths for obscured labels. If a script fails to load, confirm the server root is `dist` and filenames match exactly. If a route opens the first lesson, check its ID and the leading `#/`.

## Deployment

The [production site](https://full-stack-architecture.vercel.app) uses a separate Vercel project named `full-stack-architecture`. Its initial production deployment used the static files directly. A Git push alone does not update that deployment.

For a manual release with the Vercel CLI, check out this branch, run the integrity test and link the repository root to the existing **full-stack-architecture** project. Verify the selected account and project before publishing.

```sh
vercel link --project full-stack-architecture
vercel
# Review the preview before promoting the same source.
vercel --prod
```

Serve only `dist` with the Other framework preset. The hash routes need no rewrite rule. For rollback, redeploy a previously verified version of this project. Keep the site configuration and credentials outside version control.

## Rights and acknowledgements

Designed & Developed by **@the.suryaputraa**  
© 2026 Full Stack Architecture. All rights reserved.

This release includes [JetBrains Mono under the SIL Open Font License](dist/JetBrains-LICENSE.txt) and [Lucide icons under their included license terms](dist/Lucide-LICENSE.txt). Preserve these notices when distributing the corresponding assets. No additional open-source license is granted for the project-specific material.
