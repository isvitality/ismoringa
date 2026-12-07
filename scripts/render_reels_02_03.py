import os, math, shutil, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import requests
import imageio_ffmpeg

ENV_PATH = r"d:\Downloads\ismoringa\.env"
API_KEY = ""
if os.path.exists(ENV_PATH):
    for line in open(ENV_PATH, encoding="utf-8"):
        line = line.strip()
        if line.startswith("MINIMAX_API_KEY="):
            API_KEY = line.split("=", 1)[1].strip().strip('"').strip("'")
if not API_KEY:
    raise RuntimeError("MINIMAX_API_KEY not found in .env!")

BASE = "https://api.minimax.io"
HEADERS = {"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"}
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
VOICE_ID = "ISMoringaGreatTree01"
MUSIC_BED = r"d:\Downloads\ismoringa\movie_production\reels\_tmp_reel01\music_bed.wav"
OUT_DIR = r"d:\Downloads\ismoringa\movie_production\reels"
SITE_VID_DIR = r"d:\Downloads\ismoringa\videos\reels"
STAGE_VID_DIR = r"C:\Users\chris\.gemini\antigravity\brain\43c2e11c-a0d0-4b36-826e-3254e4a8e6f3\scratch\netlify_deploy\videos\reels"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(SITE_VID_DIR, exist_ok=True)
os.makedirs(STAGE_VID_DIR, exist_ok=True)

W, H, FPS = 1080, 1920, 30

def get_font(size, bold=True):
    for fp in [
        r"C:\Windows\Fonts\segoeuib.ttf" if bold else r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
    ]:
        if os.path.exists(fp):
            return ImageFont.truetype(fp, size)
    return ImageFont.load_default()

def synth_minimax(role, vid, spd, emo, text, out_mp3):
    payload = {
        "model": "speech-02-hd",
        "text": text,
        "stream": False,
        "voice_setting": {
            "voice_id": vid,
            "speed": spd,
            "vol": 1.0,
            "pitch": 2 if role == "kid" else 0,
            "emotion": emo,
        },
        "audio_setting": {"sample_rate": 44100, "bitrate": 128000, "format": "mp3", "channel": 1},
    }
    rt = requests.post(f"{BASE}/v1/t2a_v2", headers=HEADERS, json=payload, timeout=60)
    res_j = rt.json()
    audio_hex = res_j.get("data", {}).get("audio")
    if not audio_hex:
        payload["voice_setting"]["voice_id"] = "English_Graceful_Lady" if role == "kid" else "English_Deep-Voiced_Gentleman"
        rt = requests.post(f"{BASE}/v1/t2a_v2", headers=HEADERS, json=payload, timeout=60)
        audio_hex = rt.json().get("data", {}).get("audio")
    with open(out_mp3, "wb") as af:
        af.write(bytes.fromhex(audio_hex))
    return out_mp3

def build_card_slide(img_path, headline, subline, badge, accent_rgb, out_png):
    canvas = Image.new("RGB", (W, H), (8, 28, 20))
    draw = ImageDraw.Draw(canvas)
    # Subtle vertical emerald/midnight gradient
    for y in range(0, H, 4):
        t = y / H
        r = int(8 + t * (accent_rgb[0] * 0.16))
        g = int(28 + t * (accent_rgb[1] * 0.18))
        b = int(20 + t * (accent_rgb[2] * 0.16))
        draw.rectangle([0, y, W, y + 4], fill=(r, g, b))

    # Load and fit hero/recipe artwork cleanly into upper-middle frame
    if os.path.exists(img_path):
        im = Image.open(img_path).convert("RGBA")
        max_w, max_h = 920, 1040
        scale = min(max_w / im.width, max_h / im.height)
        nw, nh = int(im.width * scale), int(im.height * scale)
        im_r = im.resize((nw, nh), Image.Resampling.LANCZOS)
        # Soft glow ring behind art
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gdraw = ImageDraw.Draw(glow)
        cx, cy = W // 2, 760
        gdraw.ellipse([cx - 420, cy - 420, cx + 420, cy + 420], fill=(*accent_rgb, 55))
        canvas = Image.alpha_composite(canvas.convert("RGBA"), glow).convert("RGB")
        canvas.paste(im_r, ((W - nw) // 2, cy - nh // 2), im_r)

    draw = ImageDraw.Draw(canvas)
    f_badge = get_font(34, True)
    f_head = get_font(74, True)
    f_sub = get_font(42, False)
    f_cta = get_font(36, True)

    # Top badge pill
    bw = draw.textlength(badge, font=f_badge) + 64
    bx = (W - bw) // 2
    draw.rounded_rectangle([bx, 110, bx + bw, 178], radius=34, fill=(*accent_rgb,), outline=(255, 245, 200), width=3)
    draw.text((W // 2, 144), badge, fill=(10, 20, 15), font=f_badge, anchor="mm")

    # Bottom frosted caption card
    draw.rounded_rectangle([64, 1340, W - 64, 1730], radius=36, fill=(10, 34, 24), outline=(*accent_rgb,), width=4)
    draw.text((W // 2, 1435), headline, fill=(254, 243, 199), font=f_head, anchor="mm")
    draw.text((W // 2, 1535), subline, fill=(226, 232, 240), font=f_sub, anchor="mm")
    draw.text((W // 2, 1650), "ISMORINGA.COM  •  LIGHTBEARER ADVENTURES", fill=(*accent_rgb,), font=f_cta, anchor="mm")

    canvas.save(out_png, quality=95)
    return out_png

def render_reel(name, slides, vo_lines, total_sec):
    tmp = os.path.join(OUT_DIR, f"_tmp_{name}")
    os.makedirs(tmp, exist_ok=True)
    # 1. Generate slide PNGs & animated Ken Burns clips
    seg_files = []
    dur_each = total_sec / len(slides)
    frames_each = int(round(dur_each * FPS))
    for idx, (img_p, head, sub, badge, rgb) in enumerate(slides):
        png_p = os.path.join(tmp, f"slide_{idx}.png")
        build_card_slide(img_p, head, sub, badge, rgb, png_p)
        seg_mp4 = os.path.join(tmp, f"seg_{idx}.mp4")
        # Smooth Ken Burns zoom-in
        vf = f"zoompan=z='min(zoom+0.0012,1.12)':d={frames_each}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s={W}x{H}:fps={FPS},format=yuv420p"
        subprocess.run([
            FFMPEG, "-y", "-loop", "1", "-i", png_p, "-vf", vf,
            "-t", f"{dur_each:.2f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p",
            seg_mp4
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        seg_files.append(seg_mp4)

    concat_txt = os.path.join(tmp, "concat.txt")
    with open(concat_txt, "w", encoding="utf-8") as cf:
        for sf in seg_files:
            cf.write(f"file '{sf.replace(chr(92), '/')}'\n")

    raw_vid = os.path.join(tmp, "video_only.mp4")
    subprocess.run([
        FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", concat_txt, "-c", "copy", raw_vid
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # 2. Synthesize MiniMax VO lines
    vo_files = []
    for i, (role, vid, spd, emo, text, start_s) in enumerate(vo_lines):
        mp3_p = os.path.join(tmp, f"vo_{i}.mp3")
        synth_minimax(role, vid, spd, emo, text, mp3_p)
        vo_files.append((mp3_p, start_s))
        print(f"  [{name}] VO {i} ready ({os.path.getsize(mp3_p)} bytes)")

    # 3. Mix audio with music bed
    master_aac = os.path.join(tmp, "master.aac")
    mix_cmd = [FFMPEG, "-y", "-i", MUSIC_BED]
    for p, _ in vo_files:
        mix_cmd += ["-i", p]
    fparts = ["[0:a]volume=0.32[bg]"]
    labels = ["[bg]"]
    for i, (_, start_s) in enumerate(vo_files):
        ms = int(round(start_s * 1000))
        fparts.append(f"[{i+1}:a]adelay={ms}|{ms},volume=1.35[v{i}]")
        labels.append(f"[v{i}]")
    fparts.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=first:dropout_transition=2,alimiter=limit=0.95[aout]")
    mix_cmd += ["-filter_complex", ";".join(fparts), "-map", "[aout]", "-t", f"{total_sec:.1f}", "-c:a", "aac", "-b:a", "192k", master_aac]
    subprocess.run(mix_cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # 4. Final mux with +faststart for instant web streaming
    out_mp4 = os.path.join(OUT_DIR, f"{name}.mp4")
    subprocess.run([
        FFMPEG, "-y", "-i", raw_vid, "-i", master_aac,
        "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "copy", "-shortest", "-movflags", "+faststart",
        out_mp4
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"RENDERED: {out_mp4} ({os.path.getsize(out_mp4)/1048576:.2f} MB)")
    return out_mp4

# REEL #2: Meet the 6 Ancient Lightbearers
IMG_ANC = r"d:\Downloads\ismoringa\images\ancient"
render_reel(
    "reel_02_ancient_lightbearers_rise",
    slides=[
        (os.path.join(IMG_ANC, "blaze.png"), "BLAZE — SOLAR FLAME", "Wielding the Golden Flame Sword", "ANCIENT GUARDIAN 1 OF 6", (249, 115, 22)),
        (os.path.join(IMG_ANC, "frost.png"), "FROST — GLACIER SHIELD", "Starlight Ice Crystal Protector", "ANCIENT GUARDIAN 2 OF 6", (56, 189, 248)),
        (os.path.join(IMG_ANC, "shock.png"), "SHOCK — STORM SPARK", "Charging the Sky with Moringa Light", "ANCIENT GUARDIAN 3 OF 6", (250, 204, 21)),
        (os.path.join(IMG_ANC, "aqua.png"), "AQUA — LIVING TIDE", "Healing Rivers of Emerald Vitality", "ANCIENT GUARDIAN 4 OF 6", (45, 212, 191)),
        (os.path.join(IMG_ANC, "terra.png"), "TERRA — EMERALD ROOT", "Guardian of the Giant Moringa Leaf", "ANCIENT GUARDIAN 5 OF 6", (34, 197, 94)),
        (os.path.join(IMG_ANC, "gale.png"), "GALE — SKY WIND", "Carrying Moringa Seeds Across Earth", "SUMMON IN 3D AT ISMORINGA.COM", (163, 230, 53)),
    ],
    vo_lines=[
        ("tree", VOICE_ID,      0.96, "happy", "Before the modern heroes rose, six Ancient Lightbearers guarded the Great Moringa Tree.", 0.3),
        ("kid",  "Lively_Girl", 1.06, "happy", "Blaze of Fire! Frost of Ice! Shock of Lightning! Aqua of Water! Terra of Earth! And Gale of Wind!", 6.2),
        ("tree", VOICE_ID,      0.96, "happy", "Now all six are alive in interactive 3D inside the Collector's Edition book and web app.", 13.4),
        ("kid",  "Lively_Girl", 1.05, "happy", "Summon your favorite guardian right now at I S Moringa dot com!", 19.2),
    ],
    total_sec=24.0,
)

# REEL #3: Eat. Transform. Shine. (Moringa Recipes + Interactive App)
IMG_DIR = r"d:\Downloads\ismoringa\images"
render_reel(
    "reel_03_moringa_recipe_magic",
    slides=[
        (os.path.join(IMG_DIR, "lumosmoothie.webp"), "LUMO'S SMOOTHIE", "Level 1 • Light Pulse Initiation", "REAL FAMILY RECIPE #1", (246, 201, 69)),
        (os.path.join(IMG_DIR, "zyngraenergybite.webp"), "ZYNTRA'S ENERGY BITES", "Level 2 • Electric Vitality", "REAL FAMILY RECIPE #2", (251, 146, 60)),
        (os.path.join(IMG_DIR, "chokochocolate.webp"), "CHOKO'S CHOCOLATE MILK", "Level 3 • Courage & Spark Shift", "REAL FAMILY RECIPE #3", (217, 119, 6)),
        (os.path.join(IMG_DIR, "froskapopsicle.webp"), "FROSKA'S POPSICLES", "Level 4 • Frost Shield Power", "REAL FAMILY RECIPE #4", (56, 189, 248)),
        (os.path.join(IMG_DIR, "syrapancake.webp"), "LUMINA'S PANCAKES", "Level 5 • Starlight Vision", "REAL FAMILY RECIPE #5", (192, 132, 252)),
        (os.path.join(IMG_DIR, "Lightbearer_Adventures_ModernPhoneMockup.png"), "EAT. TRANSFORM. SHINE.", "Scan QR Codes • Level Up in the App", "PLAY FREE AT ISMORINGA.COM/PLAY", (72, 187, 120)),
    ],
    vo_lines=[
        ("kid",  "Lively_Girl", 1.05, "happy", "What if healthy superfood recipes actually leveled up your kid's superhero?", 0.3),
        ("tree", VOICE_ID,      0.96, "happy", "Blend Lumo's Moringa Smoothie, roll Zyntra's Energy Bites, and whisk Lumina's golden pancakes.", 5.6),
        ("kid",  "Lively_Girl", 1.05, "happy", "Every recipe unlocks Level Up Cards, I S Energy Points, and lights up our 3D world map!", 12.2),
        ("tree", VOICE_ID,      0.96, "happy", "Start your family's quest today at I S Moringa dot com!", 18.8),
    ],
    total_sec=24.0,
)

# Copy all 3 finished reels into site videos/reels/ and Netlify staging videos/reels/
for fname in [
    "reel_01_great_tree_awakens.mp4",
    "reel_02_ancient_lightbearers_rise.mp4",
    "reel_03_moringa_recipe_magic.mp4",
]:
    src = os.path.join(OUT_DIR, fname)
    if os.path.exists(src):
        shutil.copy2(src, os.path.join(SITE_VID_DIR, fname))
        shutil.copy2(src, os.path.join(STAGE_VID_DIR, fname))
        print(f"STAGED FOR WEB: {fname}")

print("ALL_REELS_DONE!")
