# Voci del cartone «Finiscila»: una voce Gemini per personaggio (voci sintetiche). Uso: bash voci.sh <cartella uscita>
O=$1; mkdir -p $O
fai(){ echo "$3" > $O/$1.txt; sed "s/\"Puck\", .6/\"$2\", .35/" ../voce-fissa.py > $O/$1.py; timeout 115 python3 $O/$1.py $O/$1.txt $O/$1 && cp $O/$1/voce.wav $O/$1.wav || echo "ERRORE $1"; }
fai 1-padre Fenrir "[shouting, worried] Leo! Ma che hai combinato?! Questa macchina costa due milioni di dollari!" &
fai 2-proprietario Algieba "[calm, slow, warm, reassuring] Tranquillo... finiscila." &
fai 3-uomo Orus "[shouting, excited] Due milioni e mezzo!" &
fai 4-donna Gacrux "[shouting, desperate] No, tre! Tre milioni!" &
fai 5-uomo2 Puck "[desperate, begging, shouting] Quattro milioni! Vi prego!" &
fai 6-proprietario Algieba "[calm, slow, confident] Non è in vendita." &
fai 7-finale Puck "[warm, confident] Non tutti vedono subito quello che hai in testa. Tu... finiscila. SEVENFROST." &
wait
