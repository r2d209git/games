while [ ! -f fr/DONE2 ]; do sleep 2; done
for z in 2 3; do ./bg far f$z.raw 1 $z; ./bg near g$z.raw 1 $z; done; echo done > fr/DONE3
