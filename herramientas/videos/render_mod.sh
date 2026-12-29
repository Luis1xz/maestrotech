#!/bin/bash
# render_mod.sh CLAVE N "esc0 esc1 esc2 esc3 esc4 esc5" MODT
export MALLOC_MMAP_THRESHOLD_=1073741824 MALLOC_TRIM_THRESHOLD_=4294967296 MALLOC_TOP_PAD_=67108864
K=$1; N=$2; E=($3); export MODT="$4"; cd /home/claude/ld2; mkdir -p seg fin
for v in ${VS:-0 1 2 3 4 5}; do
  node motor.js $K $N $v ${E[$v]} frames 0 2 seg/m$N-$v-0.mp4 & node motor.js $K $N $v ${E[$v]} frames 1 2 seg/m$N-$v-1.mp4 & wait
  node motor.js $K $N $v ${E[$v]} audio seg/m$N-$v.m4a
  printf "file 'm$N-$v-0.mp4'\nfile 'm$N-$v-1.mp4'\n" > seg/m$N-$v.txt
  ffmpeg -v error -y -f concat -safe 0 -i seg/m$N-$v.txt -i seg/m$N-$v.m4a -c copy -shortest -movflags +faststart fin/M${N}V$((v+1)).mp4 && echo LISTO $v $(du -h fin/M${N}V$((v+1)).mp4)
done
