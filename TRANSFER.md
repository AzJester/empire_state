# Moving this to another Claude account

1. Unzip this folder on your computer.
2. To just use the twin, open `Empire_State_Digital_Twin.html` in Chrome. No account is needed.
3. To put it online, open Claude Code signed in to the new account, start it in this folder, and paste this:

> Read README.md and TRANSFER.md. Publish `web_version/index.html` as a new artifact from the file on disk, titled "Empire State Building digital twin". Declare the downloads capability on it (`downloads: true`) so the blueprint save buttons work. Do not rewrite the page.

4. Open the new artifact and use its Share menu to make it public.

## Things to know

- The claude.ai page is about 15 MB. `docs/` is the version for GitHub Pages and other hosts; see README.md. Publish it from the file. Do not paste it into a chat.
- On claude.ai, the blueprint save buttons work only for people signed in to the account or organization that owns the page. Everyone else sees the drawing and can right-click it to save the image.
- Live weather, the aerial photo, the Satellite look and Street View inside the page work only in `docs/` and `Empire_State_Digital_Twin.html`.
- To change the twin, edit the files in `source/twin/`, then run `python source/build_twin.py web_version`. Test with `python source/tests/run.py` (needs Python and Google Chrome).
