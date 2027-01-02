# Runs every unfinished job, stopping before the 300 s call limit.
cd "$(dirname "$0")/.." ; start=$SECONDS
while read set name json; do for side in tiger goat; do
  f=bench/results/$set-$name-$side.json
  n=$( [ -f $f ] && node -p "require('./$f').scores.length" || echo 0 )
  [ "$n" = $([ $set = tune ] && echo 100 || echo 200) ] && continue
  left=$((250 - SECONDS + start)); [ $left -lt 15 ] && { echo MORE; exit; }
  BUDGET=$((left*1000)) node bench/run.mjs $set $name "$json" $side >/dev/null
done; done < bench/jobs.txt
echo DONE
