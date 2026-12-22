"""Bedrock-Chunkdaten: NBT (little endian), SubChunks (v8/v9), Biome (Data3D)."""
import struct

import numpy as np

TAG_DATA3D = 0x2B
TAG_SUBCHUNK = 0x2F


# --- NBT ------------------------------------------------------------------

def _nbt_payload(buf, p, t):
    if t == 1:
        return buf[p], p + 1
    if t == 2:
        return struct.unpack_from("<h", buf, p)[0], p + 2
    if t == 3:
        return struct.unpack_from("<i", buf, p)[0], p + 4
    if t == 4:
        return struct.unpack_from("<q", buf, p)[0], p + 8
    if t == 5:
        return struct.unpack_from("<f", buf, p)[0], p + 4
    if t == 6:
        return struct.unpack_from("<d", buf, p)[0], p + 8
    if t == 7:
        n = struct.unpack_from("<i", buf, p)[0]
        return bytes(buf[p + 4:p + 4 + n]), p + 4 + n
    if t == 8:
        n = struct.unpack_from("<H", buf, p)[0]
        return bytes(buf[p + 2:p + 2 + n]).decode("utf-8", "replace"), p + 2 + n
    if t == 9:
        et = buf[p]
        n = struct.unpack_from("<i", buf, p + 1)[0]
        p += 5
        out = []
        for _ in range(n):
            v, p = _nbt_payload(buf, p, et)
            out.append(v)
        return out, p
    if t == 10:
        out = {}
        while True:
            tt = buf[p]
            p += 1
            if tt == 0:
                return out, p
            n = struct.unpack_from("<H", buf, p)[0]
            name = bytes(buf[p + 2:p + 2 + n]).decode("utf-8", "replace")
            p += 2 + n
            out[name], p = _nbt_payload(buf, p, tt)
    if t == 11:
        n = struct.unpack_from("<i", buf, p)[0]
        return list(struct.unpack_from(f"<{n}i", buf, p + 4)), p + 4 + 4 * n
    if t == 12:
        n = struct.unpack_from("<i", buf, p)[0]
        return list(struct.unpack_from(f"<{n}q", buf, p + 4)), p + 4 + 8 * n
    raise ValueError(f"NBT-Tag {t}")


def read_nbt(buf, p=0):
    """Liest ein benanntes Root-Tag, gibt (wert, neue_position) zurück."""
    t = buf[p]
    n = struct.unpack_from("<H", buf, p + 1)[0]
    return _nbt_payload(buf, p + 3 + n, t)


# --- Paletten-Speicher -------------------------------------------------------

def _unpack_indices(buf, p, bits):
    """Entpackt 4096 Paletten-Indizes; Reihenfolge im Ergebnis: [x, z, y]."""
    if bits == 0:
        return np.zeros((16, 16, 16), dtype=np.int32), p
    per_word = 32 // bits
    words = -(-4096 // per_word)
    arr = np.frombuffer(buf, dtype="<u4", count=words, offset=p)
    p += words * 4
    shifts = (np.arange(per_word, dtype=np.uint32) * bits)
    idx = ((arr[:, None] >> shifts[None, :]) & ((1 << bits) - 1)).reshape(-1)[:4096]
    return idx.astype(np.int32).reshape(16, 16, 16), p


def parse_subchunk(buf, name_ids):
    """Gibt das Hauptlayer als Array globaler Block-IDs [x, z, y] zurück.

    name_ids(name) -> int bildet Blocknamen auf globale IDs ab.
    Das zweite Layer (Wasser bei wassergefüllten Blöcken) wird ebenfalls
    geliefert, falls vorhanden, sonst None.
    """
    version = buf[0]
    if version in (8, 9):
        count = buf[1]
        p = 3 if version == 9 else 2
    elif version == 1:
        count, p = 1, 1
    else:
        return None, None
    layers = []
    for _ in range(min(count, 2)):
        header = buf[p]
        p += 1
        bits = header >> 1
        idx, p = _unpack_indices(buf, p, bits)
        if bits == 0:  # ein einziger Eintrag, ohne Größenangabe
            psize = 1
        else:
            psize = struct.unpack_from("<i", buf, p)[0]
            p += 4
        pal = np.empty(psize, dtype=np.int32)
        for i in range(psize):
            tag, p = read_nbt(buf, p)
            pal[i] = name_ids(tag.get("name", "minecraft:air"), tag.get("states") or {})
        layers.append(pal[np.clip(idx, 0, psize - 1)])
    if not layers:
        return None, None
    return layers[0], (layers[1] if len(layers) > 1 else None)


def parse_biomes(buf):
    """Data3D: 256 Höhenwerte + Biome je Subchunk ab y=-64.

    Gibt eine Liste von [x, z, y]-Arrays (oder None) zurück, Index 0 = y -64..-49.
    """
    p = 512
    out = []
    prev = None
    while p < len(buf):
        header = buf[p]
        p += 1
        if header == 0xFF:
            out.append(prev)
            continue
        bits = header >> 1
        idx, p = _unpack_indices(buf, p, bits)
        if bits == 0:  # ein einziger Eintrag, ohne Größenangabe
            psize = 1
        else:
            psize = struct.unpack_from("<i", buf, p)[0]
            p += 4
        pal = np.frombuffer(buf, dtype="<i4", count=psize, offset=p).astype(np.int32)
        p += 4 * psize
        prev = pal[np.clip(idx, 0, psize - 1)]
        out.append(prev)
    return out
