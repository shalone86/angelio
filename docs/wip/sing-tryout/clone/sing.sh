#!/bin/bash
# sing.sh <name>...   sings each v-<name>.json / fixN.json that has no finished wav yet; safe to run again after a restart
cd /tmp/claude-0/s/860197431913/scratchpad/soulx/SoulX-Singer; export OMP_NUM_THREADS=4
mkdir -p ../lines; exec 9>../sing.lock; flock 9   # one job at a time: two at once are ten times slower, not two
for t in "$@"; do [ -s ../f$t.wav ] && [ ../f$t.wav -nt ../$t.json ] && { echo "$t already sung"; continue; }
n=$(python3 -c "import json;print(','.join(map(str,range(len(json.load(open('../$t.json')))))))")
../env/bin/python ../run.py ../$t.json ../part-$t.wav 32 0 $n ${SEED:-2} ps > ../log-$t.txt 2>&1 && mv ../part-$t.wav ../f$t.wav; echo $t $?; done
