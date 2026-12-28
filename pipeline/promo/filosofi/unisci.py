# Unisce le parti q (base) sostituendo i tratti n rifatti (elenchi qui sotto, in fotogrammi), con audio e codifica finale. Dalla cartella di lavoro: python unisci.py uscita.mp4
import subprocess,sys
Q=[(0,880,"q0"),(880,2060,"q1"),(2060,3140,"q2"),(3140,4164,"q3")]; N=[(345,400,"n0"),(1625,1690,"n1"),(2200,2490,"n2"),(3380,3670,"n3"),(3920,4005,"n4")]
F={**{n:a for a,b,n in Q+N}}; tag={}
for a,b,n in Q: tag.update({i:n for i in range(a,b)})
for a,b,n in N: tag.update({i:n for i in range(a,b)})
seg=[]; 
for i in range(4164):
    if seg and seg[-1][0]==tag[i]: seg[-1][2]=i+1
    else: seg.append([tag[i],i,i+1])
cmd="ffmpeg -v error -y".split(); fc=""
for k,(n,a,b) in enumerate(seg): cmd+=["-i",f"parti/{n}.mp4"]; fc+=f"[{k}:v]trim=start_frame={a-F[n]}:end_frame={b-F[n]},setpts=PTS-STARTPTS[v{k}];"
fc+="".join(f"[v{k}]" for k in range(len(seg)))+f"concat=n={len(seg)}:v=1,setsar=1[v]"
cmd+=["-i","musica.wav","-filter_complex",fc,"-map","[v]","-map",f"{len(seg)}:a"]+"-r 60 -c:v libx264 -preset fast -crf 17 -maxrate 24M -bufsize 48M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -af loudnorm=I=-15:TP=-1.5:LRA=11 -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart".split()+["-metadata","comment=Gallery backgrounds created with Grok",sys.argv[1]]
subprocess.run(cmd,check=True)
