# Ritaglia i capi dalle foto del catalogo per metterli negli ambienti del sito. uso: python ritaglia.py <prodotti> <uscita> [filtro] [cartella con le maschere di stampa.py]
import sys, glob, os, cv2, numpy as np
P, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True); MA = sys.argv[4] if len(sys.argv) > 4 else ""; s = None; W, H = 760, 820
for f in sorted(glob.glob(f"{P}/*{sys.argv[3] if len(sys.argv) > 3 else ''}*-1200.webp")):
    n = os.path.basename(f)[:-10]
    if "dettaglio" in n or "doppia-linea" in n: continue
    i = cv2.imread(f); mk = f"{MA}/{n}-maschera.png"
    if os.path.exists(mk): m = cv2.resize(cv2.imread(mk, 0), i.shape[1::-1], interpolation=cv2.INTER_AREA).astype(np.float32)/255
    else:
        from rembg import remove, new_session
        s = s or new_session("isnet-general-use"); m = remove(cv2.cvtColor(i, cv2.COLOR_BGR2RGB), session=s, only_mask=True).astype(np.float32)/255
    k, l, st, _ = cv2.connectedComponentsWithStats((m > .5).astype(np.uint8)); m *= cv2.dilate((l == 1+int(np.argmax(st[1:, 4]))).astype(np.uint8), np.ones((5, 5))); g = cv2.GaussianBlur(m, (0, 0), 1.4); a = np.clip((g-.55)/.3, 0, 1)
    dentro = (a > .98).astype(np.uint8); d = i.copy(); bordo = ((a > 0) & (dentro == 0)).astype(np.uint8)*255; d = cv2.inpaint(i, cv2.dilate(bordo, np.ones((3, 3))) | ((m <= .5)*255).astype(np.uint8)*(cv2.dilate(dentro, np.ones((9, 9)))), 3, cv2.INPAINT_TELEA)   # via l'alone beige dai bordi
    ys, xs = np.nonzero(a > .3); y0, y1, x0, x1 = ys.min(), ys.max()+1, xs.min(), xs.max()+1; c = np.dstack([d, a*255])[y0:y1, x0:x1].astype(np.float32); c[..., :3] *= c[..., 3:]/255; z = min((W-16)/c.shape[1], (H-16)/c.shape[0]); c = cv2.resize(c, None, fx=z, fy=z, interpolation=cv2.INTER_AREA)
    T = np.zeros((H, W, 4), np.float32); h, w = c.shape[:2]; y, x = H-8-h, (W-w)//2; T[y:y+h, x:x+w] = c; T[..., :3] = np.where(T[..., 3:] > 0, T[..., :3]*255/np.maximum(T[..., 3:], 1), 0); cv2.imwrite(f"{O}/{n}.webp", np.clip(T, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84]); print(n, flush=True)
