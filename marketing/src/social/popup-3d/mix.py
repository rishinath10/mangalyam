#!/usr/bin/env python3
"""Puts music and paper sounds under the frames: mix.py a|b out.mp4"""
import subprocess,sys,os
cut,out=sys.argv[1:3];A=cut=="a"
M="/home/user/mangalyam/marketing/src/media/music.mp3";d="snd/" if A else "sndb/"
OPEN=[4.8,9.6,12,14.4,16.8] if A else [0.02,2.4,4.8,7.2,9.6];F=19.2 if A else 12;DUR=24.6 if A else 18.6;off=4.80 if A else 9.60
BELL="../t5/bell.wav";TING="../t5/ting.wav";POP="../hf/social/pongal/pop.wav"
SW=[(0,.15),(1.6,.2),(3.2,.17),(4.4,.2),(5.8,.2)]  # each swish in the file, and where in it the hit is
ev=[]  # file, from, length, when, volume
for i,o in enumerate(OPEN):
    s,p=SW[i%5];ev.append((d+"swish.mp3",s,.5,max(0,o+.1-p),.8 if o==4.8 and A else .55));ev.append((d+"turn.mp3",.33,.5,o+.12,.5))
    if i: ev.append((d+"turn.mp3",.33,.3,o-.34,.28))
for k,dt in enumerate((.3,.45,.9)): ev.append((d+"swish.mp3",*[SW[k][0],.5],F+dt-.1,.4))
if A: ev+=[(POP,0,1,2.4,.6),(d+"shimmer.mp3",.5,3,3.85,6),(d+"boom.mp3",0,2.8,4.8,.3)]
ev+=[(BELL,0,4,F+.55,.3)]+[(TING,0,1.6,F+.55+j*(.6 if A else .45),.16) for j in (1,2)]
inp=["-framerate","30","-i",f"f-{cut}/%04d.jpg","-ss",str(off),"-i",M];fl=[f"[1:a]atrim=0:{DUR},asetpts=PTS-STARTPTS,volume=0.62,afade=t=out:st={DUR-1.2}:d=1.2[m]"];names="[m]"
for k,(f,s,l,at,v) in enumerate(ev):
    inp+=["-i",f];fl.append(f"[{k+2}:a]atrim={s}:{s+l},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.005,afade=t=out:st={max(0,l-.12)}:d=0.12,volume={v},adelay={int(at*1000)}:all=1[e{k}]");names+=f"[e{k}]"
fl.append(f"{names}amix=inputs={len(ev)+1}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
subprocess.run(["ffmpeg","-y","-v","error",*inp,"-filter_complex",";".join(fl),"-map","0:v","-map","[a]","-c:v","libx264","-crf","17","-preset","medium","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart","-t",str(DUR),out],check=True,stdin=subprocess.DEVNULL)
