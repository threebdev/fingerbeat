import math, sys
W, H, FPS = 320, 240, 30
kind, out, SECS, BPM = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4])
def yuv(r, g, b):
    return [max(0, min(255, int(round(x)))) for x in (0.257*r + 0.504*g + 0.098*b + 16, -0.148*r - 0.291*g + 0.439*b + 128, 0.439*r - 0.368*g - 0.071*b + 128)]
with open(out, "wb") as f:
    f.write(f"YUV4MPEG2 W{W} H{H} F{FPS}:1 Ip A1:1 C420jpeg\n".encode())
    room = bytearray()
    for y in range(H):
        room += bytes([(80 + 60*((x//20 + y//20) % 2)) for x in range(W)])
    for i in range(FPS*SECS):
        t = i / FPS
        f.write(b"FRAME\n")
        if kind == "nofinger":
            f.write(bytes(room)); f.write(bytes([128])*(W*H//2)); continue
        ph = (t*BPM/60) % 1
        p = math.exp(-((ph-0.15)**2)/0.006) + 0.35*math.exp(-((ph-0.45)**2)/0.01)
        if kind == "dimfront":   # weaker light, smaller pulse, darker finger
            Y, U, V = yuv(70 - 1.2*p + 1.5*math.sin(t*0.4), 14 - 0.3*p, 10)
        else:
            Y, U, V = yuv(200 - 6*p + 2*math.sin(t*0.4), 30 - 1.5*p, 20)
        f.write(bytes([Y])*(W*H)); f.write(bytes([U])*(W*H//4)); f.write(bytes([V])*(W*H//4))
