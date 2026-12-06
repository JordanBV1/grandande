#!/usr/bin/env python3
"""Genera iconos, splash y temas de Android con la identidad de Grandande."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / 'android' / 'app' / 'src' / 'main' / 'res'
ASSETS = ROOT / 'android-assets'
NAVY = (14, 21, 36)
CREAM = (245, 239, 230)
SUPERSAMPLE = 4
FONT = 'C:/Windows/Fonts/georgia.ttf'


def draw_mark(size, color=CREAM + (255,), scale=1.0):
    s = max(8, int(size * SUPERSAMPLE))
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx = cy = s / 2
    outer = s * 0.42 * scale
    width = max(2, int(s * 0.12 * scale))
    bbox = [cx - outer, cy - outer, cx + outer, cy + outer]
    d.arc(bbox, start=0, end=320, fill=color, width=width)
    a = math.radians(320)
    ex = cx + outer * math.cos(a)
    ey = cy + outer * math.sin(a)
    r = width / 2
    d.ellipse([ex - r, ey - r, ex + r, ey + r], fill=color)
    bar_x0 = cx - width * 0.4
    bar_x1 = cx + outer + width * 0.5
    d.rounded_rectangle(
        [bar_x0, cy - width / 2, bar_x1, cy + width / 2],
        radius=width / 2,
        fill=color
    )
    return img.resize((size, size), Image.LANCZOS)


def make_icon(size, round_icon=False):
    s = size * SUPERSAMPLE
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if round_icon:
        d.ellipse([0, 0, s - 1, s - 1], fill=NAVY + (255,))
    else:
        d.rectangle([0, 0, s, s], fill=NAVY + (255,))
    mark = draw_mark(int(s * 0.62))
    img.alpha_composite(mark, ((s - mark.width) // 2, (s - mark.height) // 2))
    return img.resize((size, size), Image.LANCZOS)


def make_foreground(size):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    mark = draw_mark(int(size * 0.60))
    img.alpha_composite(mark, ((size - mark.width) // 2, (size - mark.height) // 2))
    return img


def make_splash(width, height):
    img = Image.new('RGB', (width, height), NAVY)
    d = ImageDraw.Draw(img)
    base = min(width, height)
    mark = draw_mark(int(base * 0.26))
    font = ImageFont.truetype(FONT, max(14, int(base * 0.055)))
    text = 'Grandande'
    box = d.textbbox((0, 0), text, font=font)
    tw, th = box[2] - box[0], box[3] - box[1]
    gap = int(base * 0.045)
    top = (height - (mark.height + gap + th)) // 2
    img.paste(mark, ((width - mark.width) // 2, top), mark)
    d.text(
        ((width - tw) // 2 - box[0], top + mark.height + gap - box[1]),
        text, font=font, fill=CREAM
    )
    return img


def write(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding='utf-8')


def main():
    densities = {
        'mdpi': 48,
        'hdpi': 72,
        'xhdpi': 96,
        'xxhdpi': 144,
        'xxxhdpi': 192
    }
    for density, size in densities.items():
        folder = RES / f'mipmap-{density}'
        folder.mkdir(parents=True, exist_ok=True)
        make_icon(size).save(folder / 'ic_launcher.png')
        make_icon(size, round_icon=True).save(folder / 'ic_launcher_round.png')
        foreground = folder / 'ic_launcher_foreground.png'
        fg_size = Image.open(foreground).size[0] if foreground.exists() else int(size * 2.25)
        make_foreground(fg_size).save(foreground)

    for splash in sorted(RES.glob('drawable*/splash.png')):
        width, height = Image.open(splash).size
        make_splash(width, height).save(splash)

    ASSETS.mkdir(parents=True, exist_ok=True)
    make_icon(1024).save(ASSETS / 'icon-1024.png')
    make_splash(2732, 2732).save(ASSETS / 'splash-2732.png')

    write(RES / 'values' / 'colors.xml', '''<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#0E1524</color>
    <color name="colorPrimaryDark">#0E1524</color>
    <color name="colorAccent">#F5EFE6</color>
</resources>
''')

    write(RES / 'values' / 'ic_launcher_background.xml', '''<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0E1524</color>
</resources>
''')

    write(RES / 'drawable' / 'ic_launcher_background.xml', '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportHeight="108"
    android:viewportWidth="108">
    <path
        android:fillColor="#0E1524"
        android:pathData="M0,0h108v108h-108z" />
</vector>
''')

    write(RES / 'values' / 'styles.xml', '''<?xml version="1.0" encoding="utf-8"?>
<resources>

    <style name="AppTheme" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="colorPrimary">@color/colorPrimary</item>
        <item name="colorPrimaryDark">@color/colorPrimaryDark</item>
        <item name="colorAccent">@color/colorAccent</item>
        <item name="android:windowBackground">@color/ic_launcher_background</item>
    </style>

    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">@null</item>
    </style>

    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/splash</item>
        <item name="windowSplashScreenBackground">@color/ic_launcher_background</item>
        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
    </style>
</resources>
''')

    print('Assets de Android generados.')


if __name__ == '__main__':
    main()
