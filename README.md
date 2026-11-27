# mylesshaddix.com site

Plain HTML/CSS/JS, no builder, no subscription. Rebuilt from the Wix design.

## Files
- index.html: Films
- photos.html, perspective.html, contact.html
- styles.css: all styling (colors, fonts, spacing)
- main.js: video/photo lightbox, contact form
- assets/img, assets/video: media

## Films on the page (index.html, built by build.py)
Runner's High, PHOENIX, Lara Wedding, Kids Helping Kids. Edit the `films` list in build.py, then run `python3 build.py` (it rewrites all four pages).

Lara Wedding replaced Diaz Wedding on 2026-11-26 (Myles). Source: the final 4 minute, Dropbox-OneThreeCS/One Three CS Team Folder/Project Based/The Lara's/V2/Samantha and Steven Wedding Highlight V2.mp4 (4K, 4:23). Web copy assets/video/lara-wedding.mp4 is 1080p H.264 two-pass at 2650k + 160k AAC so it stays under GitHub's 100MB cap:
`ffmpeg -i SRC -vf "scale=1920:1080:flags=lanczos,format=yuv420p" -c:v libx264 -preset slower -tune film -b:v 2650k -maxrate 6000k -bufsize 8000k -pass 1 -an -f null /dev/null` then the same with `-pass 2 -c:a aac -b:a 160k -movflags +faststart lara-wedding.mp4`.
Hover preview = first 5.005 s at 960x540 CRF 24 (same as the other films). Thumbnail film-lara-wedding.jpg = frame at 1:47.5 (under-the-veil kiss on the rooftop), Myles picked the shot 2026-11-26. The Diaz files were removed from the folder, they're still in git history (commit 6534bcc) if he wants them back.

Local preview: .claude/launch.json "website" (python http.server on 8765).

## Editing
- Add a film: copy one `<article class="film">` block in index.html, drop the .mp4 in assets/video and a thumbnail .jpg in assets/img, update the paths and title.
- Add a photo: drop the .jpg in assets/img, copy a `<button><img></button>` into one of the three columns in photos.html.

## Hosting free on GitHub Pages
1. Free GitHub account at github.com. The username becomes the web address (username.github.io).
2. Install GitHub Desktop (desktop.github.com) and sign in. Use the app, not the website uploader, because the website caps uploads at 25MB and the videos are bigger.
3. In GitHub Desktop: File > Add Local Repository > pick this folder. Commit everything, then Publish repository named `username.github.io`, with "Keep this code private" unchecked.
4. On github.com, open the repo > Settings > Pages > Source: Deploy from a branch, `main`, `/ (root)`.
5. Live at https://username.github.io within a couple minutes. Custom domain optional (~$10-12/year).
6. Future edits: change files, then Commit and Push in GitHub Desktop. The site updates itself.

GitHub caps single files at 100MB, so videos are compressed to stay under that.

## Contact form
Uses FormSubmit (free, no account). The first time someone submits the live form, FormSubmit emails mylesshaddix@gmail.com a one-time confirmation link. Click it and every message after that lands in the inbox.
