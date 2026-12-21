# Forma Motion Studio

Turn short scripts into animated videos in a local browser editor. Choose a design per scene, preview the motion, and export MP4 or a portable project.

![Six Forma designs including Night skyline and Clockwork](docs/preview.png)

## Run locally

Use Node.js 22.12+ and npm. The editor and launcher have been tested on Windows with Microsoft Edge.

```sh
git clone https://github.com/elclaudioabierto/forma-motion-studio.git
cd forma-motion-studio
npm ci
npm start
```

Open [Forma on localhost](http://127.0.0.1:4173). The start command builds the player and starts a loopback-only server. Leave the terminal open. Stop it with Ctrl+C. Set `FORMA_PORT` to use a different port.

## Make a video

1. Start with **New Project** or edit the silent air monitoring example. Drag thumbnails to reorder scenes.
2. Use **Simple Mode** for the original typography and glyph layouts. Switch to **Remotion Studio** for 32 designs. Hover over gallery cards to see them move.
3. Pick an entrance animation and a duration. For scenes after the first, choose a transition. Lock a design before shuffling to keep it.
4. Use **Overlays** to toggle slide numbers, source credits and other presentation details.
5. Export a 24 fps MP4 or choose **Export JSON** for an editable file with embedded narration. Use **Import JSON** to restore it.

The editor autosaves one current project in browser storage. Keep exported JSON backups before clearing browser data or switching machines. Project files can contain private scripts and recordings. Generated audio lives in the local `data/` directory. No API key is needed to edit or export.

## Optional connections

- **AI story** uses the local Codex CLI. Sign in with your existing session or use device sign-in. Drafting sends the brief to Codex.
- **Voiceover** uses ElevenLabs. Supply a session key in the panel or set `ELEVENLABS_API_KEY` before starting. Loading voices contacts ElevenLabs. Generating speech sends the narration and uses account credits.

Keep the server local. It can access the signed-in CLI and configured speech account. Do not expose the port through a public proxy.

## Development

- `public/app.js` handles editing, playback and project files.
- `designs.js` draws deterministic frames for thumbnails, Remotion playback and export. The player component lives in `studio.jsx`. Run `npm run build` after changing either file.
- `server.js` serves the editor and pipes frames and narration into FFmpeg.
- With the server running, use `npm test` in another terminal with Edge installed. The test uses an isolated browser context and includes a short MP4 export.

## Credits

The example summarizes [Roque, Andrews and Santos-Lozada, PNAS (2025)](https://doi.org/10.1073/pnas.2425310122). The illustrative regional map uses US Atlas state geometry and does not depict individual monitoring sites.

The project uses [Remotion](https://www.remotion.dev/), React, FFmpeg, Fontsource, and [Font Awesome Free](https://fontawesome.com/license/free) by Fonticons, Inc. The glyph lookup is derived from Font Awesome's free solid icon metadata. See each dependency for its own terms.
