// ============================================================
// util.js – kleine Hilfsfunktionen, die an mehreren Stellen
// gebraucht werden
// ============================================================

// Berechnet den Durchschnitt einer Liste von Zahlen.
// Gibt null zurück, wenn die Liste leer ist (z. B. noch keine
// Bewertungen vorhanden).
export function durchschnitt(zahlen) {
  if (zahlen.length === 0) {
    return null;
  }

  const summe = zahlen.reduce((acc, zahl) => acc + zahl, 0);
  return summe / zahlen.length;
}
