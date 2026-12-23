import numpy as np, math, sys
W, H, FPS, SECS, BPM = 320, 240, 30, 22, 76
rng = np.random.default_rng(4)
with open(sys.argv[1], "wb") as f:
    f.write(f"YUV4MPEG2 W{W} H{H} F{FPS}:1 Ip A1:1 C420jpeg\n".encode())
    for i in range(FPS*SECS):
        t = i / FPS; ph = (t*BPM/60) % 1
        p = math.exp(-((ph-0.15)**2)/0.006) + 0.35*math.exp(-((ph-0.45)**2)/0.01)
        r, g, b = 34 - 0.8*p + 0.8*math.sin(t*0.4), 9, 7
        y = 0.257*r + 0.504*g + 0.098*b + 16; u = -0.148*r - 0.291*g + 0.439*b + 128; v = 0.439*r - 0.368*g - 0.071*b + 128
        Y = np.clip(np.round(y + rng.normal(0, 1.5, (H, W))), 0, 255).astype(np.uint8)
        f.write(b"FRAME\n"); f.write(Y.tobytes()); f.write(bytes([int(round(u))])*(W*H//4)); f.write(bytes([int(round(v))])*(W*H//4))
