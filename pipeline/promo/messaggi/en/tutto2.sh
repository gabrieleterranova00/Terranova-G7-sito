cd /tmp/claude-0/s/595573486360/scratchpad
for n in 1 2; do : > g$n/rendi.log; for i in $(seq 0 23); do echo $n $i; done; done | xargs -P 4 -L 1 sh -c 'cd g$0 && python3 rendi.py $1 24 >> rendi.log 2>&1'
for n in 1 2; do (cd g$n; bash finale.sh bozza.mp4 >/dev/null 2>&1; bash unisci.sh > un.txt 2>&1; bash finale.sh ../consegna/12-messages-episode-$n-EN-v2.mp4 > fin.txt 2>&1); done
for n in 1 2; do echo "== $n"; grep stacco g$n/un.txt g$n/c1.txt | cut -c1-90 | sort -u | tail -24; tail -3 g$n/un.txt; cat g$n/fin.txt; grep -i "error\|trace" g$n/rendi.log; done; ls -la consegna/*v2*
