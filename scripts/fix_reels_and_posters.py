import os, shutil, subprocess
from PIL import Image, ImageDraw, ImageFont
import requests
import imageio_ffmpeg

ENV_PATH = r"d:\Downloads\ismoringa\.env"
API_KEY = ""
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
SITE_VID = r"d:\Downloads\ismoringa\videos\reels"
STAGE_VID = r"C:\Users\chris\.gemini\antigravity\brain\43c2e11c-a0d0-4b36-826e-3254e4a8e6f3\scratch\netlify_deploy\videos\reels"
IMG_ANC = r"d:\Downloads\ismoringa\images\ancient"
IMG_DIR = r"d:\Downloads\ismoringa\images"
W, H, FPS = 1080, 1920, 30

def get_font(sz, bold=True):
    fp = r"C:\Windows\Fonts\segoeuib.ttf" if bold else r"C:\Windows\Fonts\segoeui.ttf"
    return ImageFont.truetype(fp, sz) if os.path.exists(fp) else ImageFont.load_default()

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

def get_audio_dur(path):
    res = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True)
    for line in res.stderr.splitlines():
        if "Duration:" in line:
            t = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = t.split(":")
            return int(h) * 3600 + int(m) * 60 + float(s)
    return 3.5

def build_slide(img_p, head, sub, badge, rgb, out_png, rounded_frame=True):
    canvas = Image.new("RGB", (W, H), (8, 28, 20))
    draw = ImageDraw.Draw(canvas)
    for y in range(0, H, 4):
        t = y / H
        draw.rectangle([0, y, W, y + 4], fill=(int(8 + t * rgb[0] * 0.16), int(28 + t * rgb[1] * 0.18), int(20 + t * rgb[2] * 0.16)))
    if os.path.exists(img_p):
        im = Image.open(img_p).convert("RGBA")
        scale = min(900 / im.width, 980 / im.height)
        nw, nh = int(im.width * scale), int(im.height * scale)
        im_r = im.resize((nw, nh), Image.Resampling.LANCZOS)
        cy = 740
        if rounded_frame:
            mask = Image.new("L", (nw, nh), 0)
            ImageDraw.Draw(mask).rounded_rectangle([0, 0, nw, nh], radius=42, fill=255)
            canvas.paste(im_r, ((W - nw) // 2, cy - nh // 2), mask)
            draw = ImageDraw.Draw(canvas)
            draw.rounded_rectangle([(W - nw) // 2 - 4, cy - nh // 2 - 4, (W + nw) // 2 + 4, cy + nh // 2 + 4], radius=46, outline=rgb, width=6)
        else:
            glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            ImageDraw.Draw(glow).ellipse([W // 2 - 410, cy - 410, W // 2 + 410, cy + 410], fill=(*rgb, 55))
            canvas = Image.alpha_composite(canvas.convert("RGBA"), glow).convert("RGB")
            canvas.paste(im_r, ((W - nw) // 2, cy - nh // 2), im_r)
    draw = ImageDraw.Draw(canvas)
    f_badge, f_head, f_sub, f_cta = get_font(34, True), get_font(68, True), get_font(40, False), get_font(34, True)
    bw = draw.textlength(badge, font=f_badge) + 64
    draw.rounded_rectangle([(W - bw) // 2, 110, (W + bw) // 2, 178], radius=34, fill=rgb, outline=(255, 245, 200), width=3)
    draw.text((W // 2, 144), badge, fill=(10, 20, 15), font=f_badge, anchor="mm")
    draw.rounded_rectangle([64, 1340, W - 64, 1730], radius=36, fill=(10, 34, 24), outline=rgb, width=4)
    draw.text((W // 2, 1435), head, fill=(254, 243, 199), font=f_head, anchor="mm")
    draw.text((W // 2, 1535), sub, fill=(226, 232, 240), font=f_sub, anchor="mm")
    draw.text((W // 2, 1650), "ISMORINGA.COM  •  LIGHTBEARER ADVENTURES", fill=rgb, font=f_cta, anchor="mm")
    canvas.save(out_png, quality=95)

def render_synced_reel(name, beats, rounded_frame=True):
    """Each beat = (img_p, head, sub, badge, rgb, role, vid, spd, text)"""
    tmp = os.path.join(OUT_DIR, f"_tmp_synced_{name}")
    os.makedirs(tmp, exist_ok=True)
    vo_entries = []
    segs = []
    cur_t = 0.0

    for i, (img_p, head, sub, badge, rgb, role, vid, spd, text) in enumerate(beats):
        mp3 = os.path.join(tmp, f"vo_{i}.mp3")
        synth_minimax(role, vid, spd, "happy", text, mp3)
        dur_vo = get_audio_dur(mp3)
        seg_dur = max(3.6, dur_vo + 0.65)  # Give 0.65s breathing room after each line so visuals & voice are 100% locked!
        vo_entries.append((mp3, cur_t + 0.20))

        png = os.path.join(tmp, f"slide_{i}.png")
        seg = os.path.join(tmp, f"seg_{i}.mp4")
        build_slide(img_p, head, sub, badge, rgb, png, rounded_frame=rounded_frame)
        frames = int(round(seg_dur * FPS))
        vf = f"zoompan=z='min(zoom+0.0010,1.10)':d={frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s={W}x{H}:fps={FPS},format=yuv420p"
        subprocess.run([
            FFMPEG, "-y", "-loop", "1", "-i", png, "-vf", vf,
            "-t", f"{seg_dur:.2f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p", seg
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        segs.append(seg)
        print(f"  [{name}] beat {i}: start={cur_t:.2f}s dur={seg_dur:.2f}s (vo={dur_vo:.2f}s) -> {head}")
        cur_t += seg_dur

    ctxt = os.path.join(tmp, "concat.txt")
    with open(ctxt, "w", encoding="utf-8") as cf:
        for s in segs:
            cf.write(f"file '{s.replace(chr(92), '/')}'\n")
    raw_vid = os.path.join(tmp, "vid.mp4")
    subprocess.run([FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", ctxt, "-c", "copy", raw_vid], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    master_aac = os.path.join(tmp, "master.aac")
    mix_cmd = [FFMPEG, "-y", "-stream_loop", "-1", "-i", MUSIC_BED]
    for p, _ in vo_entries:
        mix_cmd += ["-i", p]
    fparts = ["[0:a]volume=0.30[bg]"]
    labels = ["[bg]"]
    for i, (_, st) in enumerate(vo_entries):
        ms = int(round(st * 1000))
        fparts.append(f"[{i+1}:a]adelay={ms}|{ms},volume=1.35[v{i}]")
        labels.append(f"[v{i}]")
    fparts.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=first:dropout_transition=2,alimiter=limit=0.95[aout]")
    mix_cmd += ["-filter_complex", ";".join(fparts), "-map", "[aout]", "-t", f"{cur_t:.2f}", "-c:a", "aac", "-b:a", "192k", master_aac]
    subprocess.run(mix_cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    out_mp4 = os.path.join(OUT_DIR, f"{name}.mp4")
    subprocess.run([
        FFMPEG, "-y", "-i", raw_vid, "-i", master_aac,
        "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "copy", "-shortest", "-movflags", "+faststart", out_mp4
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    shutil.copy2(out_mp4, os.path.join(SITE_VID, f"{name}.mp4"))
    shutil.copy2(out_mp4, os.path.join(STAGE_VID, f"{name}.mp4"))
    print(f"RENDERED & STAGED: {name}.mp4 ({cur_t:.1f}s, {os.path.getsize(out_mp4)/1048576:.2f} MB)")

# 1. Re-render Reel #2 with HEROIC action-pose portraits & exact beat sync!
render_synced_reel(
    "reel_02_ancient_lightbearers_rise",
    beats=[
        (os.path.join(IMG_ANC, "blaze.png"), "BLAZE — SOLAR FLAME", "Wielding the Golden Flame Sword", "ANCIENT GUARDIAN 1 OF 6", (249, 115, 22), "tree", VOICE_ID, 0.94, "Meet Blaze of Solar Flame, lighting the shadow forest with his golden sword."),
        (os.path.join(IMG_ANC, "frost.png"), "FROST — GLACIER SHIELD", "Starlight Ice Crystal Protector", "ANCIENT GUARDIAN 2 OF 6", (56, 189, 248), "kid", "Lively_Girl", 0.98, "Frost freezes darkness with starlight ice crystals!"),
        (os.path.join(IMG_ANC, "shock.png"), "SHOCK — STORM SPARK", "Charging the Sky with Moringa Light", "ANCIENT GUARDIAN 3 OF 6", (250, 204, 21), "kid", "Lively_Girl", 0.98, "Shock charges the night sky with golden lightning!"),
        (os.path.join(IMG_ANC, "aqua.png"), "AQUA — LIVING TIDE", "Healing Rivers of Emerald Vitality", "ANCIENT GUARDIAN 4 OF 6", (45, 212, 191), "tree", VOICE_ID, 0.94, "Aqua guides healing rivers of living emerald water."),
        (os.path.join(IMG_ANC, "terra.png"), "TERRA — EMERALD ROOT", "Guardian of the Giant Moringa Leaf", "ANCIENT GUARDIAN 5 OF 6", (34, 197, 94), "tree", VOICE_ID, 0.94, "Terra awakens the giant Moringa leaf to protect every living thing."),
        (os.path.join(IMG_ANC, "gale.png"), "GALE — SKY WIND", "Summon All 6 Live in 3D!", "ISMORINGA.COM/PLAY/CHARACTERS", (163, 230, 53), "kid", "Lively_Girl", 0.97, "And Gale carries Moringa seeds across the Earth! Summon all six in 3D at I S Moringa dot com!"),
    ],
    rounded_frame=True,
)

# 2. Re-render Reel #3 with EXACT 1-to-1 Voice-to-Image Alignment!
render_synced_reel(
    "reel_03_moringa_recipe_magic",
    beats=[
        (os.path.join(IMG_DIR, "Lightbearer_Adventures_ModernPhoneMockup.png"), "EAT. TRANSFORM. SHINE.", "Real Recipes That Level Up Your Hero", "LIGHTBEARER ADVENTURES APP", (72, 187, 120), "kid", "Lively_Girl", 0.96, "What if healthy superfood recipes actually leveled up your kid's superhero?"),
        (os.path.join(IMG_DIR, "lumosmoothie.webp"), "LUMO'S SMOOTHIE", "Level 1 • Light Pulse Initiation", "REAL FAMILY RECIPE #1", (246, 201, 69), "tree", VOICE_ID, 0.94, "Start with Lumo's Moringa Smoothie for Level One Light Pulse."),
        (os.path.join(IMG_DIR, "zyngraenergybite.webp"), "ZYNTRA'S ENERGY BITES", "Level 2 • Electric Vitality", "REAL FAMILY RECIPE #2", (251, 146, 60), "kid", "Lively_Girl", 0.97, "Next, roll Zyntra's Energy Bites for unstoppable vitality!"),
        (os.path.join(IMG_DIR, "chokochocolate.webp"), "CHOKO'S CHOCOLATE MILK", "Level 3 • Courage & Spark Shift", "REAL FAMILY RECIPE #3", (217, 119, 6), "tree", VOICE_ID, 0.94, "Stir Choko's creamy Moringa Chocolate Milk for Level Three courage."),
        (os.path.join(IMG_DIR, "froskapopsicle.webp"), "FROSKA'S POPSICLES", "Level 4 • Frost Shield Power", "REAL FAMILY RECIPE #4", (56, 189, 248), "kid", "Lively_Girl", 0.97, "Freeze Froska's Berry Popsicles to unlock the Frost Shield!"),
        (os.path.join(IMG_DIR, "syrapancake.webp"), "LUMINA'S PANCAKES", "Level 5 • Starlight Vision", "PLAY FREE AT ISMORINGA.COM/GO/APP", (192, 132, 252), "tree", VOICE_ID, 0.94, "And whisk Lumina's golden Moringa Pancakes to light up the 3D World Map at I S Moringa dot com!"),
    ],
    rounded_frame=False,
)

# 3. Extract crisp poster thumbnails for ALL 3 Reels!
for idx, fname in enumerate(["reel_01_great_tree_awakens.mp4", "reel_02_ancient_lightbearers_rise.mp4", "reel_03_moringa_recipe_magic.mp4"], 1):
    mp4 = os.path.join(SITE_VID, fname)
    p_site = os.path.join(SITE_VID, f"poster_0{idx}.jpg")
    p_stage = os.path.join(STAGE_VID, f"poster_0{idx}.jpg")
    subprocess.run([FFMPEG, "-y", "-ss", "1.2", "-i", mp4, "-vframes", "1", "-q:v", "3", p_site], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    shutil.copy2(p_site, p_stage)
    print(f"POSTER_OK: poster_0{idx}.jpg ({os.path.getsize(p_site)} bytes)")

print("ALL_FIXED_AND_SYNCED!")
