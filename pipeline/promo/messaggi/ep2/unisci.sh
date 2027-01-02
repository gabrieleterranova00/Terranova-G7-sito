for i in $(seq 1 9); do [ $(grep -c FINE rendi.log) -ge 24 ] && break; sleep 10; done; grep -c FINE rendi.log
: > l.txt; for i in $(seq -w 0 23); do echo "file 'p$i.mp4'" >> l.txt; done
ffmpeg -v error -y -f concat -safe 0 -i l.txt -c copy muto.mp4
ffmpeg -v error -y -i muto.mp4 -i mixl.wav -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 20 -maxrate 6M -bufsize 12M -c:a aac -b:a 192k -movflags +faststart ep2.mp4
ffprobe -v error -count_packets -show_entries stream=codec_type,nb_read_packets,duration -of csv=p=0 ep2.mp4; ls -la ep2.mp4
C=/home/user/Terranova-G7-sito/.claude/skills/inquadrature-sevenfrost/codice
python3 $C/continuita.py ep2.mp4 > c1.txt 2>&1 & python3 $C/loop.py ep2.mp4 > c2.txt 2>&1 & ffmpeg -hide_banner -i ep2.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2; wait; tail -25 c1.txt; tail -12 c2.txt
