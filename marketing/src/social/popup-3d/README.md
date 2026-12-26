# TikTok: 3D pop-up invitations

`index.html` draws every frame in three.js: `?cut=a` is the story (Amma sent
the wedding card), `?cut=b` is "Which card would you choose?". Openings land on
the bars of the music (100 beats a minute).

Serve a folder holding these files, `lib/` (three.module.js, RoomEnvironment.js),
`a/` (Cormorant Garamond and Jost woff2) and `templates/` (a link to
`public/templates`) on port 8126, then `SUB=5 node shoot.cjs r a 0 1` for the
frames and `python3 mix.py a out.mp4` for the sound. `defs.json` is the pop-up
part of each design in `lib/templates/registry.ts`. The paper sounds are from
Epidemic Sound, downloaded once per video, and are not kept here.
