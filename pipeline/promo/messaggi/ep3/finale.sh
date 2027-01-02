# mix.wav -> limitatore su tre giri (giunzione identica) -> video
ffmpeg -v error -y -stream_loop 2 -i mix.wav -af "volume=1.0dB,aresample=192000,alimiter=limit=0.56:level=false:attack=1:release=60,aresample=48000" tre.wav
python3 -c "
import scipy.io.wavfile as w
n=len(w.read('mix.wav')[1]);r,x=w.read('tre.wav');w.write('mixl.wav',r,x[n:2*n])"
ffmpeg -v error -y -i ep3.mp4 -i mixl.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -aac_tns 0 -aac_pns 0 -aac_is 0 -movflags +faststart "$1"
ffmpeg -hide_banner -i "$1" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
