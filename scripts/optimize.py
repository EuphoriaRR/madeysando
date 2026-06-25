"""Create optimized WebP web versions of each sando image into public/ for Vite.
- public/menu/large/<n>.webp  : ~1800px wide, for full-screen feature sections
- public/menu/medium/<n>.webp : ~1100px wide, for cards / grid
- public/menu/blur/<n>.webp    : tiny blurred placeholder (LQIP)
Originals in assets/images are NEVER modified."""
import os
from PIL import Image, ImageFilter

SRC = os.path.join("assets", "images")
LARGE = os.path.join("public", "menu", "large")
MED = os.path.join("public", "menu", "medium")
BLUR = os.path.join("public", "menu", "blur")
for d in (LARGE, MED, BLUR):
    os.makedirs(d, exist_ok=True)

def resize_w(img, target_w):
    w, h = img.size
    if w <= target_w:
        return img.copy()
    nh = round(h * target_w / w)
    return img.resize((target_w, nh), Image.LANCZOS)

total_before = total_after = 0
for i in range(1, 13):
    p = os.path.join(SRC, f"{i}.png")
    total_before += os.path.getsize(p)
    img = Image.open(p).convert("RGB")

    lg = resize_w(img, 1800)
    lp = os.path.join(LARGE, f"{i}.webp")
    lg.save(lp, "WEBP", quality=82, method=6)

    md = resize_w(img, 1100)
    mp = os.path.join(MED, f"{i}.webp")
    md.save(mp, "WEBP", quality=80, method=6)

    tiny = resize_w(img, 32).filter(ImageFilter.GaussianBlur(1.2))
    bp = os.path.join(BLUR, f"{i}.webp")
    tiny.save(bp, "WEBP", quality=40, method=6)

    a = os.path.getsize(lp) + os.path.getsize(mp) + os.path.getsize(bp)
    total_after += a
    print(f"{i:>2}: large={os.path.getsize(lp)//1024}KB med={os.path.getsize(mp)//1024}KB blur={os.path.getsize(bp)//1024}KB")

print(f"\nSource total: {total_before//1024//1024} MB")
print(f"Web total:    {total_after//1024//1024} MB  ({total_after//1024} KB)")
print("done")
