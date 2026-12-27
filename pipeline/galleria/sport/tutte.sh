cd "$(dirname "$0")/.."; P=../promo/venv/bin/python
for n in pista alba discesa; do $P sport/scene.py $n 28 1152 > sport/$n.log 2>&1; $P sport/converti.py $n > /dev/null 2>&1; $P sport/finisci.py $n 1152; echo pronta $n; done
