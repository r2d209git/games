./mon 7 a .80 fr/7-a4.raw
for k in 8 9 3 4 5 6; do for i in 0 1 2 3 4 5 6 7; do ./mon $k i $(python3 -c "print($i/8)") fr/$k-i$i.raw; done; n=0; for a in .16 .30 .42 .52 .80; do ./mon $k a $a fr/$k-a$n.raw; n=$((n+1)); done; echo $k; done; echo done > fr/DONE2
