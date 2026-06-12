# Restaurant-Guide Landshut

Kleine PWA, mit der zwei Personen Restaurants in Landshut nach eigenen
Kriterien bewerten und vergleichen können.

## Technologie

- **Frontend:** HTML, CSS, JavaScript (ohne Framework), als ES-Module
- **Backend/Datenbank:** [Supabase](https://supabase.com) (PostgreSQL + Auth)
- **Hosting:** Netlify oder Vercel (statische Dateien)

## Projektstruktur

```
├─ index.html              # Einstiegsseite
├─ css/style.css           # Styles
├─ js/
│  ├─ supabase.js          # Supabase-Client (zentral)
│  ├─ auth.js              # Login, Logout, Registrierung, Profil
│  ├─ restaurants.js       # Restaurants laden, Durchschnitt berechnen
│  └─ app.js                # Seiten-Steuerung
├─ supabase/schema.sql     # Datenbank-Schema + RLS-Regeln
└─ SETUP.md                # Einrichtungs-Anleitung
```

## Erste Einrichtung

Siehe [SETUP.md](./SETUP.md) – dort steht Schritt für Schritt, wie das
Supabase-Projekt angelegt, das Schema eingespielt und die App lokal
gestartet wird.

## Baufortschritt

- [x] **Schritt 1+2:** Projektgerüst, Styles, Supabase-Client, DB-Schema
      (`supabase/schema.sql`)
- [x] **Schritt 3:** Login/Registrierung + Profil (Anzeigename)
- [x] **Schritt 4:** Restaurant-Liste mit Durchschnittsnote
- [x] **Schritt 5:** Restaurant hinzufügen
- [ ] Schritt 6: Bewerten-Seite
- [ ] Schritt 7: Detailansicht mit Vergleich beider Nutzer
- [ ] Schritt 8: PWA (manifest, service worker, icons)
- [ ] Schritt 9: Deployment (Netlify/Vercel)
