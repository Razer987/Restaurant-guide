# Deployment (Schritt 9)

Die App besteht nur aus statischen Dateien (HTML/CSS/JS) – es muss kein
eigener Server betrieben werden. Empfohlen: **Netlify** (einfachstes
Vorgehen über GitHub).

## Voraussetzung

- Die Werte `SUPABASE_URL` und `SUPABASE_ANON_KEY` in
  [`js/supabase.js`](./js/supabase.js) müssen bereits korrekt eingetragen
  sein (siehe [SETUP.md](./SETUP.md)).

## Variante A: Netlify über GitHub (empfohlen)

1. Auf https://app.netlify.com mit GitHub-Konto anmelden.
2. **"Add new site" → "Import an existing project"**.
3. Das GitHub-Repository dieses Projekts auswählen.
4. Build-Einstellungen:
   - **Build command:** leer lassen
   - **Publish directory:** `.` (Projekt-Stammverzeichnis)

   (Diese Werte stehen bereits in [`netlify.toml`](./netlify.toml), sodass
   Netlify sie automatisch erkennen sollte.)
5. **"Deploy site"** klicken. Nach kurzer Zeit ist die App unter einer
   `*.netlify.app`-URL erreichbar.
6. Bei jedem Push auf den Hauptbranch wird die Seite automatisch neu
   deployed.

## Variante B: Vercel über GitHub

1. Auf https://vercel.com mit GitHub-Konto anmelden.
2. **"Add New..." → "Project"** und das Repository auswählen.
3. Framework-Voreinstellung auf **"Other"** lassen (kein Build nötig).
4. **"Deploy"** klicken.

## Auf dem Handy installieren

1. Den erhaltenen Link (z. B. `https://dein-projekt.netlify.app`) auf
   dem Android-Handy in Chrome öffnen.
2. Menü (⋮) → **"Zum Startbildschirm hinzufügen"**.
3. Die App erscheint danach wie eine normale App auf dem Homescreen
   (siehe `manifest.json` und `service-worker.js`).
4. Den Link an Lena schicken, damit sie die App ebenfalls installieren
   kann.
