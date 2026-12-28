for s in 1 2 3 4; do ./iso $s I$s.raw 88 > I$s.txt; done; for s in 10 11 12 13 14 15 16 17 18; do ./iso $s P$s.raw 80 > P$s.txt; done; echo ok > ISODONE
