# 126v — Agency Lead Potential Analyzer

This is the static build exported from Google AI Studio's App Builder.

## Quick deploy to GitHub Pages

1. Create a **public** GitHub repo (e.g., `126v-agency-lead-analyzer`).
2. Push these files to the `main` branch.
3. In **Settings → Pages**, set:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` (folder: `/root`)
4. Wait ~1–2 minutes, then open the Pages URL shown in that section.

> If you use custom routes or client-side navigation, ensure links are relative and avoid direct deep-links on Pages.

## Local preview

On macOS/Linux/Windows with Python 3:
```bash
cd this-folder
python -m http.server 5173
# open http://localhost:5173
```

## Notes
- GitHub Pages only serves **static** assets. If your app calls private APIs or needs a server, deploy on Vercel/Netlify/Render instead, or add a lightweight server.