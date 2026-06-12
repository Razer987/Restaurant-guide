// ============================================================
// auth.js – Anmelden, Registrieren, Abmelden, Profil
// ============================================================
// Kümmert sich nur um Supabase Auth + das eigene Profil
// (Anzeigename). Die Bedienung der Seite passiert in app.js.

import { supabase } from "./supabase.js";

// Registriert einen neuen Nutzer und legt direkt sein Profil
// (Anzeigename) in der Tabelle "profiles" an.
export async function registrieren(email, passwort, anzeigename) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password: passwort,
  });

  if (error) {
    throw new Error(`Registrierung fehlgeschlagen: ${error.message}`);
  }

  // Ohne aktive Sitzung (z. B. wenn E-Mail-Bestätigung aktiviert ist)
  // dürfen wir laut RLS-Regeln noch kein Profil anlegen.
  if (!data.session) {
    throw new Error(
      "Konto wurde erstellt, aber es gibt noch keine aktive Sitzung. " +
        'Bitte in Supabase unter "Authentication -> Providers -> Email" ' +
        'die Option "Confirm email" deaktivieren (siehe SETUP.md) und ' +
        "danach erneut registrieren."
    );
  }

  await profilAnlegen(data.user.id, anzeigename);

  return data.user;
}

// Meldet einen Nutzer mit E-Mail und Passwort an.
export async function anmelden(email, passwort) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: passwort,
  });

  if (error) {
    throw new Error(`Anmeldung fehlgeschlagen: ${error.message}`);
  }

  return data.user;
}

// Meldet den aktuellen Nutzer ab.
export async function abmelden() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(`Abmelden fehlgeschlagen: ${error.message}`);
  }
}

// Liefert die aktuelle Sitzung zurück, oder null, falls niemand
// angemeldet ist.
export async function aktuelleSitzungHolen() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(`Sitzung konnte nicht geladen werden: ${error.message}`);
  }

  return data.session;
}

// Legt das Profil (Anzeigename) für einen Nutzer an.
export async function profilAnlegen(userId, anzeigename) {
  const { error } = await supabase
    .from("profiles")
    .insert({ id: userId, display_name: anzeigename });

  if (error) {
    throw new Error(`Profil konnte nicht angelegt werden: ${error.message}`);
  }
}

// Lädt das Profil (Anzeigename) eines Nutzers anhand seiner ID.
// Gibt null zurück, falls noch kein Profil existiert.
export async function profilHolen(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Profil konnte nicht geladen werden: ${error.message}`);
  }

  return data;
}
