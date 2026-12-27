# prepara lo sfondo dello schermo in fondo: python orizzonte.py (dalla cartella parete) -> ../sito/a/parete.webp
import cv2, numpy as np, os
Q = os.path.dirname(os.path.abspath(__file__)); a = cv2.imread(Q + "/orizzonte-0.jpg").astype(np.float32) / 255
# via le stelle isolate del cielo (i fiocchi li fa lo shader), grana finissima contro le bande nel buio
b = cv2.resize(a, (1920, 1080), interpolation=cv2.INTER_CUBIC); s = cv2.GaussianBlur(b, (0, 0), 1.2); b = b + (b - s) * .5
sky = cv2.GaussianBlur(cv2.medianBlur((np.clip(b, 0, 1) * 255).astype(np.uint8), 9).astype(np.float32) / 255, (0, 0), 6); m = np.clip((560 - np.arange(1080)) / 60, 0, 1)[:, None, None]; b = b * (1 - m) + sky * m
b += np.random.default_rng(7).normal(0, .0045, b.shape[:2])[..., None]
g = b.mean(2, keepdims=True); b = g + (b - g) * .88   # un filo meno ciano
cv2.imwrite(Q + "/../sito/a/parete.webp", (np.clip(b, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])
