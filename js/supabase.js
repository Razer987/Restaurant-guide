// ============================================================
// Supabase-Client: zentrale Verbindung zur Datenbank
// ============================================================
// Diese Datei wird von allen anderen Modulen importiert, damit es
// im ganzen Projekt nur EINE Verbindung gibt.
//
// WICHTIG: Trage hier deine eigenen Werte aus dem Supabase-Dashboard
// ein (Project Settings -> API). Siehe SETUP.md, Schritt 4.
//
// Der "anon"-Key darf öffentlich im Frontend stehen. Der geheime
// "service_role"-Key gehört NIEMALS in diese Datei oder ins Frontend!
// ============================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://DEIN-PROJEKT.supabase.co";
const SUPABASE_ANON_KEY = "DEIN-ANON-KEY";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Kleine Warnung in der Konsole, falls die Platzhalter noch nicht ersetzt
// wurden – hilft beim Debuggen am Anfang.
if (SUPABASE_URL.includes("DEIN-PROJEKT") || SUPABASE_ANON_KEY.includes("DEIN-ANON-KEY")) {
  console.warn(
    "[supabase.js] Bitte SUPABASE_URL und SUPABASE_ANON_KEY in js/supabase.js eintragen (siehe SETUP.md)."
  );
}
