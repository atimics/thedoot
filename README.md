# The Doot

Walk a waterfront as a small yellow bird. A voice in the square might lead to a radio broadcast, an old guestbook, a record found under the pier.

Open **dist/index.html** in a modern browser. No installation, service, account, or API keys needed. For a portable copy, run `node offline.mjs` to generate **The-Doot.html**. Deploy the contents of **dist/** on any static host.

## Walking through conversations

- Walk with A, D, the arrow keys, the on-screen arrows, or a tap on the street.
- Press E to listen. Select a bird or speech bubble to read a specific thread. Select a handle to see its posts.
- Use the district menu to travel. Select the clock or date to switch years. The street wraps around.
- Press / to search all years. Walk to a result from its conversation. Use the bookmark icon on a post to save it.

The three demo districts contain original fictional conversations from 2012, 2018, and 2024. The app has no live X connection.

## Local archives

Choose **Import archive** to read an X export ZIP, tweets.js, or JSON array. For custom JSON use string IDs, an ISO date, and text. Supply handle, author, and parent ID when available.

```json
[
  {"id":"a","date":"2016-01-01T08:00:00Z","handle":"example","text":"Do you remember this street?"},
  {"id":"b","date":"2016-01-01T08:03:00Z","handle":"second","text":"Before the station.","parent":"a"}
]
```

The parser reads selected post and account entries. It skips private messages and media. It supports up to 100,000 posts and 120 MiB of selected uncompressed data. Where raw ZIP inflation is unavailable, extract tweets.js first. A single-account export usually has only your side of a conversation. Missing parents are labelled. The same thread can appear in multiple years. The full thread view includes dates.

Imported posts replace the demo for this session. They are grouped into blocks by year and date. No archive data is uploaded or written to local storage. Archive bookmarks expire on reload. Only fictional demo bookmark IDs can persist as bookmarks. Following a numeric post link opens X in a separate tab.

## Development

Use Node 24. Run `npm install` then `npm test` for synthetic import tests and simulated DOM interactions with a native canvas renderer. No build step is needed for the web app.

## Games on the quay

Tap Space, the wing button or the open sky to launch. Hold Space or the wing to climb. Release to glide. Turn with the walking controls. Catch five fireflies before landing to earn a turquoise trail. A new flight starts a new streak.

Open **Mysteries** to take a case. Visit the marked conversations in different years, then piece together the answer. Try again if you miss. Collect headphones, a railway cap and a ferry captain who follows you. Reopen solved cases to change gear.

Import an archive to play a short memory quiz. Guess the year, month or day depending on the dates available. An archive with one date opens a random memory. Quiz content stays in the tab.

The game can remember the flight record, fictional case progress and equipment in browser storage. It never saves imported posts, quiz answers or imported bookmark IDs.
