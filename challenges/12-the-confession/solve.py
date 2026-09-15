#!/usr/bin/env python3
"""Reference solver: parses chapter12.pcap from raw bytes (no reuse of the
generator's in-memory state) to prove the challenge is solvable purely from
the shipped artifact."""
import math
import struct
import sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

P = 1000003
A = 5
INF = None


def inv(x, m=P):
    return pow(x, -1, m)


def ec_add(Pt, Qt):
    if Pt is INF:
        return Qt
    if Qt is INF:
        return Pt
    x1, y1 = Pt
    x2, y2 = Qt
    if x1 == x2 and (y1 + y2) % P == 0:
        return INF
    if Pt == Qt:
        lam = (3 * x1 * x1 + A) * inv(2 * y1) % P
    else:
        lam = (y2 - y1) * inv(x2 - x1) % P
    x3 = (lam * lam - x1 - x2) % P
    y3 = (lam * (x1 - x3) - y1) % P
    return (x3, y3)


def ec_mul(k, Pt):
    R = INF
    Q = Pt
    while k > 0:
        if k & 1:
            R = ec_add(R, Q)
        Q = ec_add(Q, Q)
        k >>= 1
    return R


def ec_neg(Pt):
    if Pt is INF:
        return INF
    x, y = Pt
    return (x, (-y) % P)


G = (2, 999998)
ORDER = 998505  # given in the chapter's own hints, per docs


def bsgs(base, target, n):
    m = int(math.isqrt(n)) + 1
    table = {}
    R = INF
    for j in range(m):
        table[R] = j
        R = ec_add(R, base)
    neg_mG = ec_neg(ec_mul(m, base))
    R = target
    for i in range(m):
        if R in table:
            return i * m + table[R]
        R = ec_add(R, neg_mG)
    return None


def read_packets(path):
    with open(path, "rb") as f:
        data = f.read()
    magic = data[:4]
    assert magic == b"\xd4\xc3\xb2\xa1", "unexpected pcap magic"
    off = 24  # global header
    frames = []
    while off < len(data):
        incl_len = struct.unpack_from("<I", data, off + 8)[0]
        off += 16
        frames.append(data[off : off + incl_len])
        off += incl_len
    return frames


def tcp_payload(frame):
    # Ethernet(14) + IPv4(20, no options assumed) + TCP(20, no options assumed)
    ip_start = 14
    ihl = (frame[ip_start] & 0x0F) * 4
    tcp_start = ip_start + ihl
    data_off = (frame[tcp_start + 12] >> 4) * 4
    payload_start = tcp_start + data_off
    return frame[payload_start:]


def main():
    path = (
        sys.argv[1]
        if len(sys.argv) > 1
        else "../../public/story-assets/12-the-confession/chapter12.pcap"
    )
    frames = read_packets(path)
    assert len(frames) == 3, f"expected 3 packets, got {len(frames)}"

    p1, p2, p3 = (tcp_payload(f) for f in frames)
    assert p1[:4] == b"CHLO"
    assert p2[:4] == b"SHLO"
    assert p3[:4] == b"DATA"

    qx, qy = struct.unpack(">II", p1[4:12])
    Q_client = (qx, qy)
    sx, sy = struct.unpack(">II", p2[4:12])
    Q_server = (sx, sy)
    nonce = p3[4:16]
    ct = p3[16:]

    print("Q_client =", Q_client)
    print("Q_server =", Q_server)

    d_client = bsgs(G, Q_client, ORDER)
    print("recovered d_client =", d_client)
    assert d_client is not None

    shared = ec_mul(d_client, Q_server)
    print("shared secret =", shared)

    import hashlib

    key = hashlib.sha256(str(shared[0]).encode()).digest()[:16]
    print("key =", key.hex())

    pt = AESGCM(key).decrypt(nonce, ct, None)
    print("\n--- decrypted ---")
    print(pt.decode())


if __name__ == "__main__":
    main()
