#!/usr/bin/env python3
"""Assemble demo-video.mp4 (1280x720, 30fps, 165s = 2:45) for Dead Tech Arcade.

Method (honest about the sandbox): headless SwiftShader here runs 1-3 FPS, so
real-time screen recording is not possible. Instead the video is assembled from
verified headless-capture frames (shots/*.jpg, 21/21 PASS) plus original slides
rendered from the repo's own .kiro/ docs, with slow zoom motion (zoompan) and
burned-in narration text. No copyrighted music, fonts, or footage. Silent audio
track (anullsrc) so the file has an audio stream for YouTube.
"""
import os, subprocess, textwrap, sys

BASE = os.path.expanduser("~/workspace/kiroween-dead-tech-arcade")
VID = os.path.join(BASE, "video")
CLIPS = os.path.join(VID, "clips")
os.makedirs(CLIPS, exist_ok=True)

FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FPS = 30

# (image, seconds, title, body) — title "" means no title overlay (slide clips: None)
CLIPS_DEF = [
    # HOOK 0:00-0:25
    ("shots/2-mid-wide.jpg", 9, "DEAD TECH ARCADE",
     "Bagaimana jika game Snake di Nokia 3310 yang sudah mati..."),
    ("shots/2c-curse.jpg", 8, "",
     "...bangkit kembali di kuburan 3D?"),
    ("shots/2d-level2.jpg", 8, "",
     "Ini Dead Tech Arcade \u2014 dibangun dengan Kiro."),
    # GAMEPLAY 0:25-1:10
    ("shots/1-menu.jpg", 10, "MENU ARCADE CRT",
     "Tiga mesin. Satu masih hidup. Kabinet, scanlines, vignette."),
    ("shots/2-mid-wide-retry.jpg", 9, "SOUL ORB +10",
     "Makan soul orb: ular memanjang, skor naik, kecepatan naik."),
    ("shots/2c-curse.jpg", 8, "CURSED ORB +50",
     "Tiap orb ke-6 terkutuk: +50 poin, tapi kena kutukan 3 detik."),
    ("shots/2b-mid-follow.jpg", 9, "NAIK LEVEL",
     "Tiap 5 orb naik level \u2014 arena berubah warna, makin gelap."),
    ("shots/3-gameover.jpg", 9, "GAME OVER",
     "Tabrak pagar atau ekor sendiri. Simpan skor, main lagi."),
    # KIRO DEEP-DIVE 1:10-2:20 (slides, no overlays)
    ("video/slides/slide_tree.png", 10, None, None),
    ("video/slides/slide_steering.png", 12, None, None),
    ("video/slides/slide_specs.png", 12, None, None),
    ("video/slides/slide_hooks.png", 14, None, None),
    ("video/slides/slide_workflow.png", 12, None, None),
    ("video/slides/slide_honest.png", 10, None, None),
    # KESIMPULAN 2:20-2:45
    ("video/slides/slide_perf.png", 12, None, None),
    ("video/slides/slide_cta.png", 13, None, None),
]

def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        print("FAILED:", " ".join(cmd))
        print(r.stderr[-3000:])
        sys.exit(1)
    return r

def wrap_body(text):
    lines = []
    for para in text.split("\n"):
        lines.extend(textwrap.wrap(para, width=54) or [""])
    return "\n".join(lines[:2])

total = 0
concat_lines = []
for i, (img, dur, title, body) in enumerate(CLIPS_DEF):
    total += dur
    frames = dur * FPS
    src = os.path.join(BASE, img)
    out = os.path.join(CLIPS, f"clip{i:02d}.mp4")
    # Zoom-in only, gentle: slides carry text near the edges (frame at 14px,
    # text at 60px), so cap zoom ~1.02; gameplay tolerates ~1.08.
    is_slide = img.startswith("video/slides")
    rate = 0.00005 if is_slide else 0.0002
    zexpr = f"1+{rate}*on"
    vf = (
        f"scale=2560:-2,"
        f"zoompan=z='{zexpr}':d={frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1280x720:fps={FPS},"
        f"format=yuv420p"
    )
    if title is not None:
        # title + body text files (avoids filter escaping issues)
        tfile = os.path.join(CLIPS, f"title{i:02d}.txt")
        bfile = os.path.join(CLIPS, f"body{i:02d}.txt")
        with open(tfile, "w") as f:
            f.write(title)
        with open(bfile, "w") as f:
            f.write(wrap_body(body))
        vf += (
            f",drawbox=x=0:y=0:w=1280:h=96:color=black@0.55:t=fill:enable='lt(t,{dur})'"
            if title else ""
        )
        if title:
            vf += (
                f",drawtext=fontfile={FONT_B}:textfile='{tfile}':fontsize=42:"
                f"fontcolor=0x39ff6a:x=(w-text_w)/2:y=28"
            )
        vf += (
            f",drawbox=x=0:y=580:w=1280:h=140:color=black@0.55:t=fill"
            f",drawtext=fontfile={FONT_R}:textfile='{bfile}':fontsize=28:"
            f"fontcolor=white:x=(w-text_w)/2:y=592:line_spacing=8"
        )
    run([
        "ffmpeg", "-y", "-v", "error", "-loop", "1", "-i", src,
        "-vf", vf, "-t", str(dur),
        "-c:v", "libx264", "-preset", "medium", "-crf", "20",
        "-r", str(FPS), "-video_track_timescale", "90000", out,
    ])
    print(f"clip {i:02d} {dur}s {os.path.basename(img)}")
    concat_lines.append(f"file '{out}'")

print("TOTAL seconds:", total)
assert total == 165, total

with open(os.path.join(CLIPS, "concat.txt"), "w") as f:
    f.write("\n".join(concat_lines) + "\n")

concat_mp4 = os.path.join(VID, "concat.mp4")
run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
     "-i", os.path.join(CLIPS, "concat.txt"), "-c", "copy", concat_mp4])

final = os.path.join(BASE, "demo-video.mp4")
run(["ffmpeg", "-y", "-v", "error", "-i", concat_mp4,
     "-f", "lavfi", "-t", "165", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
     "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k",
     "-movflags", "+faststart", "-shortest", final])

print("WROTE", final)
r = run(["ffprobe", "-v", "error", "-show_entries",
         "format=duration,size", "-show_entries", "stream=codec_name,width,height,r_frame_rate",
         "-of", "default=noprint_wrappers=1", final])
print(r.stdout)
