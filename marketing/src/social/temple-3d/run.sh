cd /tmp/claude-0/-home-user-mangalyam/00e7761c-5f9b-50af-8061-59caa318a339/scratchpad/t3; export NODE_PATH=/home/user/mangalyam/node_modules:$(npm root -g); rm -rf f
for w in 0 1 2 3; do node shoot.cjs r $w 4 & done; wait; ls f | wc -l
python3 - <<'P'
import wave,math,struct
sr=48000
def w(n,d,parts,gain):
    a=[sum(g*math.exp(-t/sr*k)*math.sin(2*math.pi*f*t/sr) for f,g,k in parts)*min(1,t/90)*gain for t in range(int(sr*d))]
    o=wave.open(n,"wb");o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes(b"".join(struct.pack("<h",int(max(-1,min(1,x))*32000)) for x in a));o.close()
w("bell.wav",4,[(523,.5,1.1),(1046,.3,1.8),(1571,.22,2.6),(2210,.14,3.6),(3130,.08,5)],.6)
w("ting.wav",1.6,[(1568,.5,3.2),(3136,.22,5),(4710,.1,7)],.5)
P
cd ../hf/social; SW=swish.wav; ev="b@0.35 s@1.5 b@1.7 s@5.3 t@4.7 s@7.45 t@6.85 s@9.6 t@9.0 s@11.75 t@11.15 s@13.9 t@13.3 b@16.0 t@17.9"
in=""; fl=""; l="[m]"; k=2; for e in $ev; do case ${e%%@*} in b) x=$OLDPWD/bell.wav; v=.55;; t) x=$OLDPWD/ting.wav; v=.28;; s) x=$SW; v=.4;; esac; in="$in -i $x"; ms=$(python3 -c "print(int(${e##*@}*1000))"); fl="$fl[$k:a]volume=$v,adelay=$ms:all=1[e$k];"; l="$l[e$k]"; k=$((k+1)); done
ffmpeg -y -v error -framerate 30 -i $OLDPWD/f/%04d.jpg -i /home/user/mangalyam/marketing/src/media/music.mp3 $in -filter_complex "[1:a]atrim=0:21,volume=0.6,afade=t=in:d=0.6,afade=t=out:st=19.4:d=1.6[m];$fl${l}amix=inputs=$((k-1)):normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[a]" -map 0:v -map "[a]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t 21 $OLDPWD/../mangalyam-4-temple-3d.mp4 </dev/null
cp $OLDPWD/f/0000.jpg $OLDPWD/../cover-4-temple-3d.jpg; ffprobe -v error -show_entries stream=width,height:format=duration,size -of csv=p=0 $OLDPWD/../mangalyam-4-temple-3d.mp4; echo DONE
