import glob,sys
sys.argv=["x","niente"];s=open("/home/user/terranova-g7-sito/pipeline/promo/filosofi4/mats.py").read();s=s[:s.index("G=sys.argv")];exec(s)
for f in glob.glob("mask-p-*.png"):m=al(f);scrivi("p-"+f[7:-4],*cesello(m,13,10))
