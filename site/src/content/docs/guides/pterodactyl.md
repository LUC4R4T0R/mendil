---
title: "Pterodactyl"
description: "Run Mendil from a Pterodactyl or Pelican panel with the Mendil egg."
---

Mendil runs with its experimental native engine there, so it works on x86_64 and ARM64 nodes and needs no TeamSpeak client. The Classic engine isn't offered, because it needs a virtual display and audio server and more shared memory (`/dev/shm`) than Pterodactyl gives a server.

There are two eggs. Both import into Pterodactyl and Pelican the same way.

| | Node.js egg (recommended) | Image egg |
|---|---|---|
| File | [`egg-mendil-nodejs.json`](https://raw.githubusercontent.com/ulaski/mendil/main/examples/pterodactyl/egg-mendil-nodejs.json) | [`egg-mendil.json`](https://raw.githubusercontent.com/ulaski/mendil/main/examples/pterodactyl/egg-mendil.json) |
| Runs on | Pelican's stock Node.js image (`ghcr.io/pelican-eggs/yolks:nodejs_26`) | Mendil's own image (`ghcr.io/ulaski/mendil:native`) |
| Mendil itself | Downloaded into the server folder when you install the server | Inside the image |
| yt-dlp | Keeps itself up to date | Updated with new Mendil images |
| Updating Mendil | Reinstall the server | Restart the server, or reinstall it if your node keeps the old image |

YouTube changes often, and an old yt-dlp is the usual reason songs stop playing. That's why the Node.js egg is the one to pick unless your panel only allows certain images.

## Add the egg

1. Download one of the two files above.
2. In the admin area, go to **Nests**, pick or create a nest, and use **Import Egg** with that file. In Pelican it's **Eggs → Import**.

## Create a server

Create a server with the Mendil egg. Give it 512 MB of memory (in testing it peaked at about 160 MB while fetching and playing songs) and 1 GB of disk, most of which holds songs downloaded ahead.

- The server's **allocation** is the web panel's port. Open `http://<node-address>:<that port>` to reach it.
- Set **TeamSpeak server** to your TeamSpeak server's address. It must be reachable from the node, so a TeamSpeak server on the same node is usually its public or LAN IP, not `localhost`.
- Set the **server password** if your TeamSpeak server has one.
- With the Node.js egg, **Mendil version** picks the release to install. `latest` is the newest one; it needs 0.7.4 or newer.

Start the server. The console shows `connected to server` once Mendil has joined, and the panel marks it as running. On first start the web panel password is in the console.

## How it runs

Pterodactyl starts the server as its own user and mounts the server's folder at `/home/container`. Mendil notices that and keeps everything there: its identity and settings in `.ts3client`, and songs downloaded ahead in `cache`. Keep `.ts3client`: it holds the bot's identity, so server groups you give the bot stay. **Stop** shuts Mendil down cleanly.

With the Node.js egg, the install script also puts Mendil in `src` and `node_modules`, and a standalone yt-dlp in `bin`. Mendil checks for a new yt-dlp two minutes after starting and then once a day. If a song played recently, it tries the new yt-dlp on that song and goes back to the previous one if it doesn't work. Reinstalling the server replaces Mendil and yt-dlp and keeps `.ts3client` and `cache`.

Both eggs were tested by running them the way Pterodactyl's daemon does: the install script in its install container, then the server as an unprivileged user with `/home/container` and the server's port. CI does this for the Node.js egg on every change. If you run one on a real panel, [tell us how it went](https://github.com/ulaski/mendil/issues/new/choose).
