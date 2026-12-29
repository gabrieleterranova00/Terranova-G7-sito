# dalla cartella di lavoro: bash unisci.sh <uscita.mp4>
ls parti/*.mp4 | sed "s|.*|file '&'|" > lista.txt
ffmpeg -v error -y -f concat -safe 0 -i lista.txt -i suono.wav -map 0:v -map 1:a -r 60 -c:v libx264 -preset medium -crf 17 -maxrate 24M -bufsize 48M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -af "volume=-1.6dB,alimiter=limit=0.80:level=false:attack=2:release=60" -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart "$1"
