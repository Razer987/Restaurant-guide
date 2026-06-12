# Setup-Anleitung (Schritt 1 & 2)

Diese Anleitung bringt dich von "leerer Ordner" zu "App läuft lokal und kann
sich mit Supabase verbinden".

## 1. Supabase-Projekt anlegen

1. Gehe auf https://supabase.com und erstelle (falls noch nicht vorhanden)
   ein kostenloses Konto.
2. Klicke auf **"New Project"**.
   - Name: z. B. `restaurant-guide-landshut`
   - Datenbank-Passwort: gut merken/speichern (wird selten gebraucht).
   - Region: am besten eine Region in Europa (z. B. Frankfurt).
3. Warte, bis das Projekt fertig eingerichtet ist (dauert ca. 1–2 Minuten).

## 2. Datenbank-Tabellen anlegen

1. Im Supabase-Dashboard links auf **"SQL Editor"** klicken.
2. Eine neue Query erstellen ("New query").
3. Den gesamten Inhalt der Datei [`supabase/schema.sql`](./supabase/schema.sql)
   hineinkopieren.
4. Auf **"Run"** klicken. Es sollten keine Fehler erscheinen.
5. Kontrolle: Unter **"Table Editor"** sollten jetzt die Tabellen
   `profiles`, `restaurants`, `criteria` und `ratings` auftauchen. In
   `criteria` sollten bereits 5 Einträge stehen (Essen, Preis, Ambiente,
   Service, Sauberkeit).

## 3. E-Mail-Bestätigung deaktivieren (für 2-Personen-App empfohlen)

Damit Registrierung ohne E-Mail-Bestätigung sofort funktioniert:

1. Im Dashboard: **Authentication → Providers → Email**.
2. **"Confirm email"** ausschalten.
3. Speichern.

> Das kann später wieder aktiviert werden, ist für den privaten Gebrauch
> aber nicht nötig.

## 4. API-Zugangsdaten holen

1. Im Dashboard: **Project Settings → API**.
2. Dort findest du:
   - **Project URL** (z. B. `https://abcd1234.supabase.co`)
   - **anon public**-Key (langer Text, beginnt meist mit `eyJ...`)
3. Beide Werte in die Datei [`js/supabase.js`](./js/supabase.js) eintragen
   (siehe Kommentare dort).

> Hinweis: Der **anon**-Key darf öffentlich im Frontend stehen – dafür ist er
> gemacht. Der geheime **service_role**-Key darf NIEMALS im Code landen.

## 5. App lokal starten

Weil die App JavaScript-Module (`import`/`export`) verwendet, funktioniert sie
nicht per Doppelklick auf `index.html` (Browser blockiert `file://`-Module).
Stattdessen einen kleinen lokalen Webserver starten:

```bash
# Python (meist vorinstalliert):
python3 -m http.server 8000

# oder mit Node.js:
npx serve .
```

Danach im Browser öffnen: http://localhost:8000

## 6. Testen

- Die Seite sollte ein Login/Registrierungs-Formular zeigen.
- Registrierung mit E-Mail + Passwort + Anzeigename testen (für dich und
  Lena jeweils einmal).
- Nach erfolgreichem Login sollte oben dein Anzeigename erscheinen, mit
  einem "Abmelden"-Button.

Wenn das funktioniert, ist die Basis fertig und wir können mit der
Restaurant-Liste (Schritt 4) weitermachen.
