import os, math, wave, shutil, subprocess
import numpy as np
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

OUT_DIR = r"d:\Downloads\ismoringa\audiobook\chapters"
MASTER_DIR = r"d:\Downloads\ismoringa\audiobook"
WEB_AUDIO_DIR = r"d:\Downloads\ismoringa\assets\audiobook"
STAGE_AUDIO_DIR = r"C:\Users\chris\.gemini\antigravity\brain\43c2e11c-a0d0-4b36-826e-3254e4a8e6f3\scratch\netlify_deploy\assets\audiobook"
for d in [OUT_DIR, MASTER_DIR, WEB_AUDIO_DIR, STAGE_AUDIO_DIR]:
    os.makedirs(d, exist_ok=True)

# Generate a gentle 2.2s D-major crystalline emerald chapter chime (WAV)
CHIME_WAV = os.path.join(OUT_DIR, "_chime.wav")
sr = 44100
dur = 2.2
t = np.linspace(0, dur, int(sr * dur), endpoint=False)
chime = np.zeros_like(t)
for idx, freq in enumerate([293.66, 369.99, 440.0, 587.33]):  # D4, F#4, A4, D5
    st = idx * 0.16
    env = np.where(t >= st, np.exp(-2.6 * np.maximum(0, t - st)), 0.0)
    chime += 0.14 * env * np.sin(2 * math.pi * freq * t)
chime = np.clip(chime, -0.9, 0.9)
with wave.open(CHIME_WAV, "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(sr)
    wf.writeframes((chime * 32767).astype(np.int16).tobytes())

CHAPTERS = [
    (
        "00_Opening_Credits_and_Welcome",
        "Opening Credits & Hello Bright Star",
        [
            "The Arrival of the Moringa Trees. Collector's Edition. Written by Christopher Vivace and Jody Pope. Published by I.S. Verse Publishing. And told to you now, from my own roots and branches... by me, The Great Tree.",
            "Hello, Bright Star. Come sit beneath my emerald leaves for a moment. Did you know you have magic inside you? Yes, real magic. It lives in your smile, your dreams, and even in the food you eat. This story is very special. It is a message from far, far away, from trees that can talk, planets that shine, and light that knows your name. We Moringa Trees aren't just trees. We are Lightbringers from the stars, and we came here for you. We want to teach you how to glow from the inside out, with powerful foods, kind thoughts, and fun recipes that feel like spells. So as you listen, remember: you're not just hearing a story. You're becoming part of it. Are you ready to grow with me?",
        ],
    ),
    (
        "01_Chapter_1_Seeds_of_the_Stars",
        "Chapter 1: Seeds of the Stars",
        [
            "Chapter One. Seeds of the Stars. Let me take you back to the very beginning, before I ever felt Earth's warm soil beneath my roots.",
            "In the depths of space where the stars shine bright, a great secret was held hidden from sight. It was the seeds of life waiting to be sown, a gift from the universe that was yet unknown. The seeds were pure magic and full of light. They shone with brilliance so pure and bright. They held the power to create something new, and the universe waited to see what we'd do.",
            "As we reached out with powerful branches oh so strong, we spread our magic far and long. For we were not just any trees, that much was true. We were the Moringa Trees, full of wisdom and hue. With our magic and power we knew we must expand, to give the universe a gift oh so grand. We reached out with our branches so strong, and spread our magic far and wide. For we knew that the universe was in need of light, to guide and to teach and to help plant right.",
            "We Moringa Trees continued to grow, our magic and wisdom forever in tow. Born from the seeds of the universe, our magic and wisdom were a gift that could never be reversed. Made of starlight and the essence of life, a wonder so great the universe prospered without strife. We grew in strength and wisdom too, cleaning the darkness like a gentle cosmic shower, born to shine bright with protection, pure might, and honorable valor, so the wholeness of our teachings could assist and mend all the broken-hearted people in a world that would soon begin.",
        ],
    ),
    (
        "02_Chapter_2_The_Journey_to_Earth",
        "Chapter 2: The Journey to Earth",
        [
            "Chapter Two. The Journey to Earth. From stars we journeyed, bringing life and light to your world. Oh, Bright Star, I still remember the wonder of that flight.",
            "So we flew through the galaxy's wide expanse, passing by stars that gave us a dance. As we continued on our journey so bold, we encountered many wonders, both young and old. We knew our fate was to spread our magic far, wide, and great. So we left our birthplace in the depths of the sky, with branches held high and leaves that could fly. We knew our journey would be tough, yet we had the strength, the magic, and the love.",
            "We passed by nebulae that sparkled with light, and planets that glowed in the darkness of night. Then, at last, we saw it... a planet so blue, with oceans so vast, and skies so new. I knew in my heart that this was our place. A new home to grow, and a new world to embrace. And so we landed on the soil so dark and rich. Our roots grew deep, supporting branches without a twitch. We settled into this beautiful Earth home very well, and oh, what stories we were about to tell.",
        ],
    ),
    (
        "03_Chapter_3_Whispers_of_Wisdom",
        "Chapter 3: Whispers of Wisdom",
        [
            "Chapter Three. Whispers of Wisdom. Remember this truth I whispered to the forest: to grow in understanding is to unlock the wisdom of the universe.",
            "As we Moringa Trees settled into our new abode, the creatures of the earth we began to behold. For we were not just trees, you see, but beings of great wisdom with intelligence so free. The creatures of the earth were amazed and inspired by the magic of the trees that never tired. They gathered around my trunk, listening to my whispers with great reverence and ease, knowing we held something so wise, a gift from the universe that could open their eyes.",
            "We shared our wisdom so vast, teaching every creature to live and to last. With our guidance they began to grow and thrive. They confided their hopes beneath our glowing canopy, knowing we were a gift from the sky. And so we continued to shine, our magic and power forever in line.",
        ],
    ),
    (
        "04_Chapter_4_The_Six_Ancient_Lightbearers",
        "Chapter 4: The Six Ancient Lightbearers",
        [
            "Chapter Four. The Six Ancient Lightbearers. Listen closely now, Bright Star. Heroes arise not from might alone, but from the seeds of kindness and courage planted within their hearts.",
            "As we shared our wisdom so bright, I knew the creatures needed more than just light. For the world held shadows of danger and fear, and they needed protectors to make the way clear. So we gathered the magic of the sky, and awakened six heroes with power from high. We called them the Lightbearers, with power so bright, sent to the world to make everything right.",
            "The Ancient Lightbearers were six, each with a wondrous gift. There was Blaze, with the power of solar fire and his golden flame sword. Frost, with the power of starlight ice so pure. Shock, with the power of golden lightning so strong. Aqua, with the healing power of living water. Terra, with the mighty emerald power of Earth and her giant glowing Moringa leaf. And Gale, with the soaring power of sky wind. Together, my six Ancient Lightbearers stood ready for their very first fight, marching forward with courage to protect the land.",
        ],
    ),
    (
        "05_Chapter_5_The_Battle_for_the_Light",
        "Chapter 5: The Battle for the Light",
        [
            "Chapter Five. The Battle for the Light. I watched from the crest of the twilight hill as my six young guardians stepped into the deepest shadows.",
            "The Lightbearers advanced where shadows lay deep, hearts blazing with a promise they vowed they would keep. Though night pressed around them with fury and spite, their courage sparked even the blackest of nights. With courage ablaze, they stood tall, determined to rise if ever they'd fall. They met the darkness with a powerful shout, and the battle began!",
            "Blaze lit the way with his fiery golden sword! Aqua washed away the shadow mist with her luminous tidal waves! Terra shook the ground with her mighty Moringa roots! Frost froze the darkness with her crystalline ice rings! Shock blasted the shadows with lightning so bright! And Gale swept the night away with her swirling emerald winds!",
            "The battle was fierce and lasted through the night, for they knew every creature's freedom was counting on their light. At last, after hours, the shadows shattered and fled. The beings of the forest cheered with glee as my six Ancient Lightbearers emerged victorious with the rising golden sun!",
        ],
    ),
    (
        "06_Chapter_6_The_Legacy_and_Passing_of_the_Torch",
        "Chapter 6: The Legacy & Passing of the Torch",
        [
            "Chapter Six. The Legacy and the Passing of the Torch. For what is planted must someday bloom again.",
            "My branches swelled with joy to see our legacy come alive: a world full of hope where darkness met its fate. And the six Ancient Lightbearers were not alone, for more and more young heroes had sprouted and grown. We had planted a seed of hope and light, and that seed bloomed from roots of pure grace. On that shimmering golden morning, Blaze, Frost, Shock, Aqua, Terra, and Gale passed the glowing Moringa seed of light forward to a brand-new generation: Lumo, Zyntra, Choko, Froska, and Lumina... and straight into your hands, Bright Star.",
            "From high up above, we Moringa Trees smiled down at the world we truly loved. For we knew our journey from the stars had been worth it all. Even in the darkest of days, a hero can rise up and light the way.",
        ],
    ),
    (
        "07_Chapter_7_Five_Lightbearer_Recipes_and_Closing",
        "Chapter 7: The Five Lightbearer Recipes & Closing",
        [
            "Chapter Seven. Your Lightbearer Initiations. Now, Bright Star, it is your turn to awaken your own inner light in the kitchen with your family!",
            "Level One: Lumo's Moringa Smoothie for Light Pulse. Blend together one cup of frozen berries, one banana, one cup of spinach, one tablespoon of honey, and one teaspoon of Moringa powder, with milk or yogurt until silky smooth. Drink up, and hear my blessing: your light now shines bright. Go forth and share it with the world!",
            "Level Two: Zyntra's Moringa Energy Bites for Vitality. Combine one cup of rolled oats, half a cup of peanut butter, one third cup of honey, a quarter cup of Moringa powder, and half a teaspoon of vanilla extract. Roll into bites and chill for thirty minutes. Your strength shields others, and your light inspires!",
            "Level Three: Choko's Moringa Chocolate Milk for Courage and Spark Shift. Stir together one cup of milk, one tablespoon of cocoa powder, one tablespoon of honey, and one teaspoon of Moringa powder until rich and smooth. May your light guide the hearts of all. Use it wisely!",
            "Level Four: Froska's Moringa Berry Popsicles for Frost Shield. Blend one cup of Greek yogurt, half a cup of frozen mixed berries, one tablespoon of honey, and one teaspoon of Moringa powder, then freeze for four hours. Your inner light shall lead you to new heights!",
            "And Level Five: Lumina's Golden Moringa Pancakes for Starlight Vision. Whisk flour, a touch of sugar, baking powder, a pinch of salt, one egg, milk, Moringa powder, and melted butter, then cook until golden brown.",
            "Thank you for listening, Bright Star. Remember to visit I S Moringa dot com to summon all twelve of us in interactive 3D, unlock your Level-Up Hero Cards, and light up the world map. This has been The Arrival of the Moringa Trees, written by Christopher Vivace and Jody Pope, narrated by The Great Tree. Eat. Transform. Shine!",
        ],
    ),
]

def synth_segment(text, out_mp3):
    payload = {
        "model": "speech-02-hd",
        "text": text,
        "stream": False,
        "voice_setting": {
            "voice_id": VOICE_ID,
            "speed": 0.93,
            "vol": 1.0,
            "pitch": 0,
            "emotion": "happy",
        },
        "audio_setting": {"sample_rate": 44100, "bitrate": 128000, "format": "mp3", "channel": 1},
    }
    r = requests.post(f"{BASE}/v1/t2a_v2", headers=HEADERS, json=payload, timeout=90)
    res_j = r.json()
    audio_hex = res_j.get("data", {}).get("audio")
    if not audio_hex:
        raise RuntimeError(f"MiniMax error: {r.status_code} {str(res_j)[:260]}")
    with open(out_mp3, "wb") as f:
        f.write(bytes.fromhex(audio_hex))
    return out_mp3

chapter_mp3s = []
for slug, title, paras in CHAPTERS:
    seg_files = []
    print(f"Synthesizing {title} ({len(paras)} paragraphs)...")
    for idx, ptxt in enumerate(paras):
        seg_p = os.path.join(OUT_DIR, f"_{slug}_p{idx}.mp3")
        if not os.path.exists(seg_p) or os.path.getsize(seg_p) < 1000:
            synth_segment(ptxt, seg_p)
        seg_files.append(seg_p)

    # Concatenate chime + paragraphs with ACX-clean loudness normalization (44.1 kHz, 192 kbps MP3)
    ch_out = os.path.join(OUT_DIR, f"{slug}.mp3")
    cmd = [FFMPEG, "-y", "-i", CHIME_WAV]
    for sf in seg_files:
        cmd += ["-i", sf]
    n_in = len(seg_files) + 1
    concat_in = "".join([f"[{i}:a]" for i in range(n_in)])
    af = f"{concat_in}concat=n={n_in}:v=0:a=1,loudnorm=I=-19:TP=-3:LRA=7[aout]"
    cmd += [
        "-filter_complex", af, "-map", "[aout]",
        "-ar", "44100", "-ac", "1", "-b:a", "192k",
        "-metadata", f"title={title}",
        "-metadata", "artist=The Great Tree (Christopher Vivace & Jody Pope)",
        "-metadata", "album=The Arrival of the Moringa Trees (Audiobook)",
        ch_out,
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    chapter_mp3s.append(ch_out)
    print(f"  MASTERED: {slug}.mp3 ({os.path.getsize(ch_out)/1048576:.2f} MB)")

# Build Complete Unabridged Master Audiobook MP3
full_out = os.path.join(MASTER_DIR, "The_Arrival_of_the_Moringa_Trees_FULL_AUDIOBOOK_Great_Tree_Edition.mp3")
clist = os.path.join(OUT_DIR, "_full_concat.txt")
with open(clist, "w", encoding="utf-8") as cf:
    for p in chapter_mp3s:
        cf.write(f"file '{p.replace(chr(92), '/')}'\n")
subprocess.run([
    FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", clist, "-c", "copy", full_out
], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print(f"\nFULL AUDIOBOOK MASTERED: {full_out} ({os.path.getsize(full_out)/1048576:.2f} MB)")

# Stage all 8 chapters + full master for live streaming/download inside /play/admin!
for p in chapter_mp3s + [full_out]:
    bn = os.path.basename(p)
    shutil.copy2(p, os.path.join(WEB_AUDIO_DIR, bn))
    shutil.copy2(p, os.path.join(STAGE_AUDIO_DIR, bn))

# Clean up temporary paragraph fragments
for fn in os.listdir(OUT_DIR):
    if fn.startswith("_"):
        try: os.remove(os.path.join(OUT_DIR, fn))
        except: pass

print("ALL_AUDIOBOOK_CHAPTERS_STAGED_FOR_WEB!")
