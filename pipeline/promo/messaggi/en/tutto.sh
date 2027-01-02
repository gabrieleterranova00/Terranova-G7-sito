cd /tmp/claude-0/s/595573486360/scratchpad
for n in 1 2 3; do for i in $(seq 0 23); do echo $n $i; done; done | xargs -P 4 -L 1 bash en/uno.sh
for n in 1 2 3; do (cd en$n; bash finale.sh bozza.mp4 >/dev/null 2>&1; bash unisci.sh > un.txt 2>&1; bash finale.sh ../consegna/12-messages-episode-$n-EN.mp4 > fin.txt 2>&1); done
for n in 1 2 3; do echo "== $n"; tail -9 en$n/un.txt; cat en$n/fin.txt; grep -i "error\|trace" en$n/rendi.log; done; ls -la consegna/*EN*
