#!/usr/bin/env python3
"""
Erzeugt einfache Platzhalter-App-Icons (Teller-Symbol) als PNG.

Nur mit Python-Standardbibliothek (kein Pillow nötig). Kann später
durch eigene Icons ersetzt werden -- einfach icon-192.png und
icon-512.png in diesem Ordner überschreiben.

Aufruf: python3 generate-placeholder-icons.py
"""

import os
import struct
import zlib

# Farben passend zu css/style.css
HINTERGRUND = (0xD9, 0x48, 0x0F, 255)  # --farbe-primary
TELLER = (255, 255, 255, 255)
ESSEN = (0xA8, 0x35, 0x0A, 255)  # --farbe-primary-dunkel


def write_png(pfad, groesse):
    mitte = groesse / 2
    teller_radius = groesse * 0.42
    essen_radius = groesse * 0.20

    raw = bytearray()
    for y in range(groesse):
        raw.append(0)  # Filter-Byte (keine Vorhersage)
        for x in range(groesse):
            dx = x - mitte + 0.5
            dy = y - mitte + 0.5
            abstand = (dx * dx + dy * dy) ** 0.5

            if abstand <= essen_radius:
                farbe = ESSEN
            elif abstand <= teller_radius:
                farbe = TELLER
            else:
                farbe = HINTERGRUND

            raw += bytes(farbe)

    komprimiert = zlib.compress(bytes(raw), 9)

    def chunk(tag, daten):
        inhalt = tag + daten
        crc = zlib.crc32(inhalt) & 0xFFFFFFFF
        return struct.pack(">I", len(daten)) + inhalt + struct.pack(">I", crc)

    ihdr = struct.pack(">IIBBBBB", groesse, groesse, 8, 6, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", komprimiert)
        + chunk(b"IEND", b"")
    )

    with open(pfad, "wb") as f:
        f.write(png)


if __name__ == "__main__":
    ordner = os.path.dirname(os.path.abspath(__file__))
    write_png(os.path.join(ordner, "icon-192.png"), 192)
    write_png(os.path.join(ordner, "icon-512.png"), 512)
    print("Icons erzeugt: icon-192.png, icon-512.png")
