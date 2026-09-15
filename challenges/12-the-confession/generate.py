#!/usr/bin/env python3
"""
Generates the chapter 12 pcap: a toy-curve ECDH handshake followed by an
AES-GCM-encrypted HTTP request, framed as synthetic Ethernet/IPv4/TCP
packets. Deterministic (fixed seed), so re-running reproduces
byte-identical output. Organizer-only — the private scalars below must
never ship to players; see notebook_page.txt for what actually does.

Usage: python3 generate.py
(writes ../../public/story-assets/12-the-confession/chapter12.pcap)
"""
import hashlib
import os
import random
import socket
import struct
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

# ---------------- toy curve ----------------
P = 1000003
A = 5
B = 7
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


G = (2, 999998)
ORDER = 998505

random.seed(20261112)  # fixed -- reproducible build
d_client = random.randint(2, ORDER - 2)
d_server = random.randint(2, ORDER - 2)
Q_client = ec_mul(d_client, G)
Q_server = ec_mul(d_server, G)
shared = ec_mul(d_client, Q_server)
assert shared == ec_mul(d_server, Q_client)

key = hashlib.sha256(str(shared[0]).encode()).digest()[:16]
plaintext = (
    b"GET /confession HTTP/1.1\r\n"
    b"Host: archive.internal\r\n"
    b"X-Note: whatever this admits, it was mine to find\r\n"
    b"\r\n"
    b"FLAG: Apophenia\r\n"
)
nonce = bytes.fromhex("00112233445566778899aabb")
ct = AESGCM(key).encrypt(nonce, plaintext, None)
assert AESGCM(key).decrypt(nonce, ct, None) == plaintext

print("d_client =", d_client)
print("d_server =", d_server)
print("Q_client =", Q_client)
print("Q_server =", Q_server)
print("shared   =", shared)
print("key      =", key.hex())


# ---------------- packet framing ----------------
def point_bytes(pt):
    x, y = pt
    return struct.pack(">II", x, y)


CLIENT_IP = "10.13.37.10"
SERVER_IP = "10.13.37.99"
CLIENT_PORT = 51422
SERVER_PORT = 4223
CLIENT_MAC = bytes.fromhex("0242ac110002")
SERVER_MAC = bytes.fromhex("0242ac110063")

pkt1_payload = b"CHLO" + point_bytes(Q_client)
pkt2_payload = b"SHLO" + point_bytes(Q_server)
pkt3_payload = b"DATA" + nonce + ct


def ip_checksum(header: bytes) -> int:
    if len(header) % 2:
        header += b"\x00"
    total = sum(struct.unpack("!%dH" % (len(header) // 2), header))
    while total >> 16:
        total = (total & 0xFFFF) + (total >> 16)
    return (~total) & 0xFFFF


def build_ipv4(src, dst, payload, proto=6, ident=0):
    ver_ihl = (4 << 4) | 5
    total_len = 20 + len(payload)
    header = struct.pack(
        "!BBHHHBBH4s4s",
        ver_ihl, 0, total_len, ident, 0, 64, proto, 0,
        socket.inet_aton(src), socket.inet_aton(dst),
    )
    csum = ip_checksum(header)
    header = header[:10] + struct.pack("!H", csum) + header[12:]
    return header + payload


def tcp_checksum(src, dst, tcp_seg):
    pseudo = struct.pack(
        "!4s4sBBH", socket.inet_aton(src), socket.inet_aton(dst), 0, 6, len(tcp_seg)
    )
    data = pseudo + tcp_seg
    if len(data) % 2:
        data += b"\x00"
    total = sum(struct.unpack("!%dH" % (len(data) // 2), data))
    while total >> 16:
        total = (total & 0xFFFF) + (total >> 16)
    return (~total) & 0xFFFF


def build_tcp(src_ip, dst_ip, src_port, dst_port, seq, ack, payload, flags=0x18):
    data_off = (5 << 4)
    header = struct.pack(
        "!HHIIBBHHH",
        src_port, dst_port, seq, ack, data_off, flags, 65535, 0, 0,
    )
    csum = tcp_checksum(src_ip, dst_ip, header + payload)
    header = header[:16] + struct.pack("!H", csum) + header[18:]
    return header + payload


def eth_frame(src_mac, dst_mac, payload, ethertype=0x0800):
    return dst_mac + src_mac + struct.pack("!H", ethertype) + payload


def make_packet(src_ip, dst_ip, src_mac, dst_mac, src_port, dst_port, seq, ack, payload):
    tcp_seg = build_tcp(src_ip, dst_ip, src_port, dst_port, seq, ack, payload)
    ip_pkt = build_ipv4(src_ip, dst_ip, tcp_seg)
    return eth_frame(src_mac, dst_mac, ip_pkt)


seq_c = 1000
seq_s = 5000
frames = [
    make_packet(CLIENT_IP, SERVER_IP, CLIENT_MAC, SERVER_MAC, CLIENT_PORT, SERVER_PORT,
                seq_c, 0, pkt1_payload),
    make_packet(SERVER_IP, CLIENT_IP, SERVER_MAC, CLIENT_MAC, SERVER_PORT, CLIENT_PORT,
                seq_s, seq_c + len(pkt1_payload), pkt2_payload),
    make_packet(CLIENT_IP, SERVER_IP, CLIENT_MAC, SERVER_MAC, CLIENT_PORT, SERVER_PORT,
                seq_c + len(pkt1_payload), seq_s + len(pkt2_payload), pkt3_payload),
]

# ---------------- pcap file ----------------
PCAP_GLOBAL = struct.pack(
    "<IHHiIII", 0xA1B2C3D4, 2, 4, 0, 0, 65535, 1  # LINKTYPE_ETHERNET
)


def pcap_record(ts_sec, ts_usec, frame):
    return struct.pack("<IIII", ts_sec, ts_usec, len(frame), len(frame)) + frame


out = PCAP_GLOBAL
base_ts = 1794556800  # arbitrary fixed timestamp
for i, fr in enumerate(frames):
    out += pcap_record(base_ts, i * 1000, fr)

OUT_PATH = os.path.join(
    os.path.dirname(__file__),
    "..", "..", "public", "story-assets", "12-the-confession", "chapter12.pcap",
)
with open(OUT_PATH, "wb") as f:
    f.write(out)
print("wrote", OUT_PATH, len(out), "bytes")
