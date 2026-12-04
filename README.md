# Brighton AI Studio

An Android AI assistant app: Chat, Writer, Image, Video, Study and Translator tools, plus History and Profile.

## Structure

- `app/src/main/java/.../MainActivity.java` - Android shell (a WebView)
- `app/src/main/assets/` - the interface (HTML, CSS, JavaScript)
- `.github/workflows/build-apk.yml` - builds the APK on GitHub

## Getting the APK

1. Push this project to GitHub (branch `main`).
2. Open the **Actions** tab and wait for **Build APK** to finish.
3. Open the finished run and download the **Brighton-AI-Studio-debug-apk** artifact.
4. Unzip it and install the `.apk` on your phone.

## Connecting real AI

Open `app/src/main/assets/app.js` and set `API_BASE_URL` to your secure backend.
Never put private AI API keys inside the app.
