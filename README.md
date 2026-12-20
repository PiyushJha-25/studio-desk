# Studio Desk — Five apps, one home

One fictional production studio workspace for Projects, Clients, Finance, Hiring and Sales. A static, dependency-free app built with HTML, CSS and JavaScript modules.

## Run and deploy
```sh
python -m http.server 8000
```
Open http://localhost:8000. Deploy the main branch root using GitHub Pages, Vercel or Netlify (no build required).

## Walkthrough
- Home shows actionable items today across the five apps. Click the summary cards to filter by dependency and the app tabs to narrow the queue.
- Click **Prepare for call** for Sunrise Foods. The latest client message sits above all other content, followed by separate waiting-on-us and waiting-on-client lists and context from all five apps.
- Navigate to each app; search and filter records and open their detail dialogs. The Clients app lists the three sample clients.
- Use the top-bar role selector to switch to **Editor**: Projects and Clients remain; Finance, Hiring and Sales disappear from navigation, home, client brief and detail lookup. This is a UI demo, not real authorization.
- Open Design system to see colors, type scale, spacing and eight reusable components. Theme selection applies throughout the app.

## Design decisions
Use one consistent navigation shell, semantic color tokens and a concise attention queue. The client brief is a working preparation view instead of five disconnected dashboards. Shared data joins on client ID; dependency and status are separate so the accountable party is always clear. Do not expose other app data in editor mode. All sample data, including client quotes, is fictional.

## AI usage
ChatGPT helped refine the compact layout after reviewing laptop screenshots and helped create and review the sample model, component system, reusable rendering code, responsive styles and test checks. The project follows the provided workflow requirements and uses intentionally fictional data.

## Test
```sh
node tests/data.test.mjs
```

### Interaction shortcuts
Press / on Home to search the current queue. Switch between List and Board to review deadlines or group actions by responsibility. Open any row to see its details. On a client brief, expand Call checklist to mark talking points reviewed. These marks are local to this browser and preview role. They do not change work status. Motion respects the system reduced-motion preference.
