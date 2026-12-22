"""Minimaler, reiner Python-Leser für Mojangs LevelDB (Bedrock-Welten).

Liest alle Tabellen (.ldb) und Logs (.log) eines db/-Ordners und liefert pro
Schlüssel den neuesten Wert. Unterstützt die Kompressionsarten von Mojang:
0 = keine, 2 = zlib, 4 = zlib raw (deflate ohne Header).
"""
import os
import struct
import zlib

TYPE_DELETION = 0
TYPE_VALUE = 1


def _varint(buf, pos):
    result = shift = 0
    while True:
        b = buf[pos]
        pos += 1
        result |= (b & 0x7F) << shift
        if not b & 0x80:
            return result, pos
        shift += 7


def _decompress(data, ctype):
    if ctype == 0:
        return data
    if ctype == 2:
        return zlib.decompress(data)
    if ctype == 4:
        return zlib.decompress(data, -15)
    raise ValueError(f"Unbekannte Kompression {ctype}")


def _block_entries(block):
    num_restarts = struct.unpack_from("<I", block, len(block) - 4)[0]
    end = len(block) - 4 - 4 * num_restarts
    pos = 0
    key = b""
    while pos < end:
        shared, pos = _varint(block, pos)
        non_shared, pos = _varint(block, pos)
        vlen, pos = _varint(block, pos)
        key = key[:shared] + block[pos:pos + non_shared]
        pos += non_shared
        yield key, block[pos:pos + vlen]
        pos += vlen


def _read_block(data, offset, size):
    raw = data[offset:offset + size]
    ctype = data[offset + size]
    return _decompress(raw, ctype)


def iter_table(path):
    """Liefert (user_key, sequence, type, value) aus einer .ldb-Datei."""
    with open(path, "rb") as f:
        data = f.read()
    footer = data[-48:]
    p = 0
    _, p = _varint(footer, p)  # metaindex offset
    _, p = _varint(footer, p)  # metaindex size
    idx_off, p = _varint(footer, p)
    idx_size, p = _varint(footer, p)
    index = _read_block(data, idx_off, idx_size)
    for _, handle in _block_entries(index):
        off, q = _varint(handle, 0)
        size, q = _varint(handle, q)
        for ikey, value in _block_entries(_read_block(data, off, size)):
            tag = struct.unpack_from("<Q", ikey, len(ikey) - 8)[0]
            yield ikey[:-8], tag >> 8, tag & 0xFF, value


def _iter_log_records(data):
    """Setzt die physischen 32-KB-Blöcke des Logs zu Datensätzen zusammen."""
    BLOCK = 32768
    pos = 0
    pending = b""
    while pos + 7 <= len(data):
        left = BLOCK - pos % BLOCK
        if left < 7:
            pos += left
            continue
        _, length, rtype = struct.unpack_from("<IHB", data, pos)
        pos += 7
        chunk = data[pos:pos + length]
        pos += length
        if rtype == 0:  # Füllbytes
            continue
        if rtype == 1:  # FULL
            yield chunk
        elif rtype == 2:  # FIRST
            pending = chunk
        elif rtype == 3:  # MIDDLE
            pending += chunk
        elif rtype == 4:  # LAST
            yield pending + chunk
            pending = b""


def iter_log(path):
    with open(path, "rb") as f:
        data = f.read()
    for rec in _iter_log_records(data):
        seq, count = struct.unpack_from("<QI", rec, 0)
        p = 12
        for i in range(count):
            vtype = rec[p]
            p += 1
            klen, p = _varint(rec, p)
            key = rec[p:p + klen]
            p += klen
            if vtype == TYPE_VALUE:
                vlen, p = _varint(rec, p)
                value = rec[p:p + vlen]
                p += vlen
            else:
                value = b""
            yield key, seq + i, vtype, value


def read_db(db_dir, key_filter=None):
    """Gibt {user_key: value} mit dem jeweils neuesten Stand zurück.

    key_filter(key) -> bool wählt Schlüssel vorab aus (spart Speicher).
    """
    best = {}
    for name in sorted(os.listdir(db_dir)):
        path = os.path.join(db_dir, name)
        if name.endswith(".ldb") or name.endswith(".sst"):
            it = iter_table(path)
        elif name.endswith(".log"):
            it = iter_log(path)
        else:
            continue
        for key, seq, vtype, value in it:
            if key_filter is not None and not key_filter(key):
                continue
            cur = best.get(key)
            if cur is None or seq > cur[0]:
                best[key] = (seq, vtype, value)
    return {k: v for k, (s, t, v) in best.items() if t == TYPE_VALUE}
