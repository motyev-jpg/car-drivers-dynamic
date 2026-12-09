# Architecture: Car Trip Registration (server-side)

The page runs on Google Apps Script. The server builds the page and serves it, and it writes each trip to a Google Sheet in Google Drive. There is no static hosting and no public API endpoint. The browser calls one server function through `google.script.run`.

**Live page:** https://script.google.com/macros/s/AKfycbyCM0W4qMy372IJe3j7QSkGfxvJ2RGe9BuAYi_65gkQYbUYtBQ57-0W6VLOGf392vqf/exec

## Components

| Component | Where | Role |
|---|---|---|
| `Code.gs` → `doGet()` | Apps Script (server) | Serves `Index.html` through HtmlService |
| `Code.gs` → `addTrip(name, destination)` | Apps Script (server) | Checks and cleans the input, takes a lock, adds a row |
| `Index.html` | Built on the server, runs in the browser | Shows the form and calls `addTrip` through `google.script.run` |
| Google Sheet "רישום נסיעות - דינמי" | Google Drive folder | Stores the trips. Columns: date & time, name, destination |
| `localStorage` | User's browser | Remembers the driver's name for the next visit |

The Web App is deployed with **Execute as: Me** and **Who has access: Anyone**. Visitors don't sign in. The server code always runs with the owner's permissions.

## Page load (server)

```mermaid
flowchart TD
    A([User opens /exec URL]) --> B[Google runs doGet on Apps Script]
    B --> C[HtmlService builds the page from Index.html<br/>title, viewport meta]
    C --> D[Page returned inside Google's sandbox iframe]
    D --> E{Name saved in localStorage?}
    E -- Yes --> F[Pre-fill name field]
    E -- No --> G[Empty form]
```

## Submit flow (browser)

```mermaid
flowchart TD
    A([User clicks Send]) --> B{Name and destination filled?}
    B -- No --> C[Show error: fill name and destination]
    B -- Yes --> D[Disable button, show 'sending...']
    D --> E["google.script.run.addTrip(name, destination)"]
    E --> F{Server result}
    F -- Success: timestamp --> G[Save name to localStorage<br/>Clear destination<br/>Show success with time]
    F -- Failure --> H[Show error: try again]
    G --> I[Enable button]
    H --> I
```

## `addTrip` flow (server)

```mermaid
flowchart TD
    A([addTrip called]) --> B[Trim and limit length:<br/>name ≤ 100, destination ≤ 200]
    B --> C{Both fields present?}
    C -- No --> D[throw Error → failure handler]
    C -- Yes --> E[Acquire script lock, wait up to 10s]
    E --> F[Open sheet by SHEET_ID]
    F --> G[Timestamp in Asia/Jerusalem<br/>dd/MM/yyyy HH:mm]
    G --> H["appendRow: time, 'name, 'destination"]
    H --> I[Return timestamp → success handler]
    E -. timeout / error .-> D
    F -. error .-> D
    I --> J[Release lock]
    D --> J
```

## Request sequence

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser (Index.html)
    participant S as Apps Script server
    participant G as Google Sheet

    U->>S: GET /exec
    S->>S: doGet() → HtmlService
    S-->>B: HTML page (sandboxed iframe)
    U->>B: Fill name + destination, click Send
    B->>S: google.script.run.addTrip(name, destination)
    S->>S: Validate, sanitize, lock
    S->>G: appendRow([time, name, destination])
    G-->>S: OK
    S-->>B: timestamp
    B-->>U: "The trip was recorded (time)"
```

## Compared with the static version (`car-drivers`)

| | Static (`car-drivers`) | Server-side (this repo) |
|---|---|---|
| Who serves the page | GitHub Pages | Apps Script `doGet` |
| Browser → server call | `fetch` POST to a public `/exec` URL | `google.script.run` |
| CORS workaround | `text/plain` body, follows the redirect | Not needed |
| URL in the code | Hardcoded in `index.html` | None. The URL is the page |
| Sheet | "רישום נסיעות" | "רישום נסיעות - דינמי" |
| Banner | None | Google's "created by a Google Apps Script user" bar |

## Design notes

- **Logic on the server:** `SHEET_ID`, the checks and the write all run on the server. The browser only gets the HTML and the return value.
- **Script lock:** two people can send at the same moment. The lock makes `appendRow` calls run one after the other.
- **`'` prefix:** the sheet stores the value as text. Input that starts with `=`, `+`, `-` or `@` is never run as a formula.
- **Access:** anyone with the link can add rows. To limit access, redeploy with "Anyone with Google account", or check `Session.getActiveUser()` in `addTrip`. The second option requires "Execute as: User accessing the web app".
- **Redeploying:** after any code change, publish a new version under **Deploy > Manage deployments > Edit > New version**. This keeps the same `/exec` URL.
