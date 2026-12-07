import os, zipfile, uuid
import fitz  # PyMuPDF
from PIL import Image

KDP_DIR = r"E:\googlebackup\supabaseimages\finalbook\Print Version\KDP_READY_2026"
INTERIOR_PDF = os.path.join(KDP_DIR, "1_UPLOAD_INTERIOR_Both_Hardcover_and_Paperback_8.25x11_124p.pdf")
PAPERBACK_COVER_PDF = os.path.join(KDP_DIR, "3_UPLOAD_PAPERBACK_COVER_8.25x11_124p.pdf")

OUT_EPUB = os.path.join(KDP_DIR, "4_UPLOAD_KINDLE_EBOOK_INTERIOR_124p_FixedLayout.epub")
OUT_COVER = os.path.join(KDP_DIR, "5_UPLOAD_KINDLE_EBOOK_COVER_RGB.jpg")

TMP_IMG_DIR = os.path.join(KDP_DIR, "_Previews_DO_NOT_UPLOAD", "_kindle_tmp_pages")
os.makedirs(TMP_IMG_DIR, exist_ok=True)

# 1. Extract crisp Kindle eBook Front Cover (1650x2200 sRGB JPG) from Paperback Cover PDF
# Paperback full wrap is 17.041" x 11.250" (0.125" bleed on top/bottom/left/right, 8.25" back + 0.291" spine + 8.25" front)
print("1) Extracting Kindle eBook Front Cover (1650x2200 RGB JPG)...")
cdoc = fitz.open(PAPERBACK_COVER_PDF)
cpage = cdoc[0]
rect = cpage.rect  # in points (72 pt = 1 in)
bleed_pt = 0.125 * 72.0
trim_w_pt = 8.25 * 72.0
trim_h_pt = 11.0 * 72.0
front_clip = fitz.Rect(
    rect.width - bleed_pt - trim_w_pt,
    bleed_pt,
    rect.width - bleed_pt,
    bleed_pt + trim_h_pt,
)
# 200 DPI -> 1650 x 2200 px
cmat = fitz.Matrix(200 / 72.0, 200 / 72.0)
cpix = cpage.get_pixmap(matrix=cmat, clip=front_clip, alpha=False)
cimg = Image.frombytes("RGB", [cpix.width, cpix.height], cpix.samples).resize((1650, 2200), Image.Resampling.LANCZOS)
cimg.save(OUT_COVER, "JPEG", quality=94, optimize=True, subsampling=0)
cdoc.close()
print(f"   Saved Cover: {OUT_COVER} ({cimg.size[0]}x{cimg.size[1]}, {os.path.getsize(OUT_COVER)/1024:.1f} KB)")

# 2. Render all 124 Interior Pages (trim 8.25" x 11.00" -> 1200x1600 sRGB JPEGs)
print("2) Rendering 124 interior pages for Fixed-Layout EPUB3...")
doc = fitz.open(INTERIOR_PDF)
total_pages = len(doc)
PAGE_W, PAGE_H = 1200, 1600
img_files = []

for idx in range(total_pages):
    page = doc[idx]
    pr = page.rect
    # Interior PDF is 8.375" x 11.250" (0.125" outer bleed on top, bottom, and outer edge)
    # Trim cleanly by 9pt top/bottom and 4.5pt left/right (or 0.125" outer) to exact 3:4 aspect
    clip = fitz.Rect(4.5, 9.0, pr.width - 4.5, pr.height - 9.0)
    scale_x = PAGE_W / clip.width
    scale_y = PAGE_H / clip.height
    pix = page.get_pixmap(matrix=fitz.Matrix(scale_x, scale_y), clip=clip, alpha=False)
    im = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
    if im.size != (PAGE_W, PAGE_H):
        im = im.resize((PAGE_W, PAGE_H), Image.Resampling.LANCZOS)
    fname = f"page_{idx+1:03d}.jpg"
    fpath = os.path.join(TMP_IMG_DIR, fname)
    im.save(fpath, "JPEG", quality=85, optimize=True)
    img_files.append((idx + 1, fname, fpath))
    if (idx + 1) % 25 == 0 or idx + 1 == total_pages:
        print(f"   Rendered {idx + 1}/{total_pages} pages...")
doc.close()

# 3. Package Valid KDP Fixed-Layout EPUB3
print("3) Packaging KDP Fixed-Layout EPUB3...")
book_uuid = str(uuid.uuid4())
manifest_items = [
    '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
    '<item id="cover-img" href="images/cover.jpg" media-type="image/jpeg" properties="cover-image"/>',
    '<item id="css" href="style.css" media-type="text/css"/>',
]
spine_items = []

for num, fname, _ in img_files:
    manifest_items.append(f'<item id="img_{num:03d}" href="images/{fname}" media-type="image/jpeg"/>')
    manifest_items.append(f'<item id="p_{num:03d}" href="page_{num:03d}.xhtml" media-type="application/xhtml+xml"/>')
    spread_prop = ' properties="page-spread-right"' if num % 2 == 1 else ' properties="page-spread-left"'
    spine_items.append(f'<itemref idref="p_{num:03d}"{spread_prop}/>')

content_opf = f'''<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="pub-id" prefix="rendition: http://www.idpf.org/vocab/rendition/#">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="pub-id">urn:uuid:{book_uuid}</dc:identifier>
    <dc:title>The Arrival of the Moringa Trees (Collector&#x27;s Edition)</dc:title>
    <dc:creator>Christopher Vivace</dc:creator>
    <dc:creator>Jody Pope</dc:creator>
    <dc:publisher>I.S Verse Publishing</dc:publisher>
    <dc:language>en</dc:language>
    <meta property="dcterms:modified">2026-12-07T17:30:00Z</meta>
    <meta property="rendition:layout">pre-paginated</meta>
    <meta property="rendition:orientation">auto</meta>
    <meta property="rendition:spread">landscape</meta>
    <meta name="cover" content="cover-img"/>
  </metadata>
  <manifest>
    {chr(10).join("    " + x for x in manifest_items)}
  </manifest>
  <spine>
    {chr(10).join("    " + x for x in spine_items)}
  </spine>
</package>
'''

nav_xhtml = f'''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>Table of Contents</title>
</head>
<body>
  <nav epub:type="toc" id="toc">
    <h1>Table of Contents</h1>
    <ol>
      <li><a href="page_001.xhtml">Title &amp; Opening</a></li>
      <li><a href="page_004.xhtml">Table of Contents</a></li>
      <li><a href="page_005.xhtml">Chapter 1: The Arrival of the Moringa Trees</a></li>
      <li><a href="page_060.xhtml">Chapters 5–7: The 6 Ancient Lightbearers</a></li>
      <li><a href="page_101.xhtml">The Passing of the Torch</a></li>
      <li><a href="page_105.xhtml">Grand Finale &amp; Recipes</a></li>
    </ol>
  </nav>
</body>
</html>
'''

style_css = f'''html, body {{
  margin: 0;
  padding: 0;
  width: {PAGE_W}px;
  height: {PAGE_H}px;
  overflow: hidden;
  background: #052e16;
}}
img {{
  display: block;
  width: {PAGE_W}px;
  height: {PAGE_H}px;
  object-fit: cover;
}}
'''

container_xml = '''<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>
'''

with zipfile.ZipFile(OUT_EPUB, "w") as zf:
    # mimetype MUST be first and uncompressed (ZIP_STORED) per EPUB3 spec
    zf.writestr("mimetype", "application/epub+zip", compress_type=zipfile.ZIP_STORED)
    zf.writestr("META-INF/container.xml", container_xml, compress_type=zipfile.ZIP_DEFLATED)
    zf.writestr("OEBPS/content.opf", content_opf, compress_type=zipfile.ZIP_DEFLATED)
    zf.writestr("OEBPS/nav.xhtml", nav_xhtml, compress_type=zipfile.ZIP_DEFLATED)
    zf.writestr("OEBPS/style.css", style_css, compress_type=zipfile.ZIP_DEFLATED)
    zf.write(OUT_COVER, "OEBPS/images/cover.jpg", compress_type=zipfile.ZIP_STORED)
    for num, fname, fpath in img_files:
        zf.write(fpath, f"OEBPS/images/{fname}", compress_type=zipfile.ZIP_STORED)
        xhtml = f'''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width={PAGE_W}, height={PAGE_H}"/>
  <title>Page {num}</title>
  <link rel="stylesheet" type="text/css" href="style.css"/>
</head>
<body>
  <img src="images/{fname}" alt="Page {num}"/>
</body>
</html>
'''
        zf.writestr(f"OEBPS/page_{num:03d}.xhtml", xhtml, compress_type=zipfile.ZIP_DEFLATED)

# Clean up temporary page JPEGs
import shutil
shutil.rmtree(TMP_IMG_DIR, ignore_errors=True)

print(f"SUCCESS! Built Kindle Fixed-Layout EPUB3: {OUT_EPUB} ({os.path.getsize(OUT_EPUB)/1048576:.2f} MB, {total_pages} pages)")
