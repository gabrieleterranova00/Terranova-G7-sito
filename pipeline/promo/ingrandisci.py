# Ingrandisce i fotogrammi con il modello onnx e li porta a 1080x1920. Uso: python -I ingrandisci.py <srvgg.onnx> <uscita> <cartella>...
import sys, os, glob
import numpy as np, cv2, onnxruntime as ort
o = ort.SessionOptions(); o.intra_op_num_threads = int(os.environ.get("FILI", 4)); rete = ort.InferenceSession(sys.argv[1], o)
for d in sys.argv[3:]:
    u = f"{sys.argv[2]}/{os.path.basename(d.rstrip('/'))}"; os.makedirs(u, exist_ok=True)
    for f in sorted(glob.glob(d + "/*.png")):
        q = f"{u}/{os.path.basename(f)}"
        if os.path.exists(q): continue
        x = cv2.imread(f)[..., ::-1].astype(np.float32).transpose(2, 0, 1)[None] / 255
        y = np.clip(rete.run(None, {"input": x})[0][0].transpose(1, 2, 0)[..., ::-1] * 255, 0, 255).astype(np.uint8)
        h, w = y.shape[:2]; k = min(h, round(w * 16 / 9)); y = y[(h - k) // 2:(h - k) // 2 + k]
        cv2.imwrite(q, cv2.resize(y, (1080, 1920), interpolation=cv2.INTER_AREA))
