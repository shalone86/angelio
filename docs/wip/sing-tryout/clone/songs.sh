#!/bin/bash
# songs.sh <name>...  sing, tune, place and check each song in turn; safe to run again (sung songs are kept). Report: rep-<name>.txt
cd /tmp/claude-0/s/860197431913/scratchpad/soulx; P=../v/bin/python; C=/home/user/angelio/docs/wip/sing-tryout/clone
for t in "$@"; do [ -s rep-$t.txt ] && [ rep-$t.txt -nt v-$t.json ] && { cat rep-$t.txt; continue; }
  while pgrep -f "[.]/run.py" >/dev/null; do sleep 10; done
  ./sing.sh v-$t; id=$(grep -oP "(?<![a-z])$t=\('\K[^']+" $C/verses.py | head -1)
  { $P $C/tune.py fv-$t.wav v-$t.json dv-$t.wav | tail -1; $P $C/verses.py place $t; $P $C/slips.py $id; $P $C/words.py $id; $P $C/rude.py $id; } > tmp-$t.txt 2>/dev/null; mv tmp-$t.txt rep-$t.txt; cat rep-$t.txt; done
