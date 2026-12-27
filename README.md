# Chatter, the website

Messages that arrive the moment they're sent, with who is online and what you haven't read yet.
React, Tailwind CSS, Zustand and Socket.IO. The server is in
[chatter-backend](https://github.com/nandanSrivastava/chatter-backend).

## Run it on your computer

Start the server first (see its README), then:

```sh
npm install
npm run dev
```

Open http://localhost:5173. If the server isn't on port 3000: `BACKEND=http://localhost:4000 npm run dev`.

## Online

Vercel builds this from `main`. `vercel.json` passes `/api` on to the server, so signing in works
with an ordinary cookie of this site. **If the server's address changes, change it there.**
The live connection goes straight to the server, which tells the page its own address.
There are no environment variables to set.
