#!/usr/bin/env python3
"""Generate the original SVG artwork used by the Veltrix Open demo.

Everything is procedural so the theme ships without third-party imagery.
Run from the project root:  python3 tools/generate-art.py
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets" / "img"
OUT.mkdir(parents=True, exist_ok=True)

GRAIN = """
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.055"/></feComponentTransfer>
    <feBlend in="SourceGraphic" mode="overlay"/>
  </filter>
"""


def svg(name, w, h, body, defs=""):
    doc = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
        f'width="{w}" height="{h}" role="img">\n<defs>{defs}{GRAIN}</defs>\n'
        f'<g filter="url(#grain)">\n{body}\n</g>\n</svg>\n'
    )
    (OUT / name).write_text(doc, encoding="utf-8")
    print("wrote", name)


def streaks():
    """Dark, out-of-focus light ribbons for the hero and contact band."""
    w, h = 1920, 1200
    defs = """
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="34"/>
    </filter>
    <filter id="soft2" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="12"/>
    </filter>
    <linearGradient id="warm" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0" stop-color="#ee4305" stop-opacity="0"/>
      <stop offset=".38" stop-color="#ff7a3c" stop-opacity=".85"/>
      <stop offset=".62" stop-color="#ffd2a8" stop-opacity=".55"/>
      <stop offset="1" stop-color="#ee4305" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="cool" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5b7ea8" stop-opacity="0"/>
      <stop offset=".45" stop-color="#9fc4e8" stop-opacity=".5"/>
      <stop offset="1" stop-color="#3b5878" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="silver" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset=".5" stop-color="#e8eef5" stop-opacity=".38"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="glow" cx=".7" cy=".4" r=".6">
      <stop offset="0" stop-color="#3d2a20" stop-opacity=".9"/>
      <stop offset="1" stop-color="#0e0e0f" stop-opacity="0"/>
    </radialGradient>
    """
    body = f"""
  <rect width="{w}" height="{h}" fill="#0b0b0c"/>
  <rect width="{w}" height="{h}" fill="url(#glow)"/>
  <g filter="url(#soft)">
    <path d="M-120 980 C 380 760, 720 520, 1080 470 C 1400 425, 1650 300, 2040 120"
          fill="none" stroke="url(#warm)" stroke-width="86"/>
    <path d="M-80 300 C 320 420, 760 470, 1120 360 C 1450 260, 1700 330, 2020 520"
          fill="none" stroke="url(#cool)" stroke-width="120"/>
    <path d="M-100 700 C 400 640, 760 780, 1180 690 C 1520 615, 1760 660, 2020 820"
          fill="none" stroke="url(#silver)" stroke-width="90"/>
    <path d="M-60 1120 C 500 980, 900 1000, 1300 860 C 1600 755, 1820 760, 2000 900"
          fill="none" stroke="url(#warm)" stroke-width="70" opacity=".55"/>
  </g>
  <g filter="url(#soft2)" opacity=".8">
    <path d="M-80 560 C 420 520, 780 600, 1150 520 C 1500 445, 1780 470, 2020 620"
          fill="none" stroke="#ffffff" stroke-opacity=".3" stroke-width="8"/>
    <path d="M-60 760 C 380 690, 820 760, 1210 660 C 1520 580, 1800 610, 2020 700"
          fill="none" stroke="#dfe8f2" stroke-opacity=".22" stroke-width="4"/>
  </g>
  <g filter="url(#soft2)" opacity=".55">
    <path d="M-60 1120 C 500 980, 900 1000, 1300 860 C 1600 755, 1820 760, 2000 900"
          fill="none" stroke="url(#warm)" stroke-width="34"/>
  </g>
  <rect width="{w}" height="{h}" fill="#0e0e0f" opacity=".18"/>
"""
    svg("bg-streaks.svg", w, h, body, defs)


def streaks_light():
    """Sunlit ribbons for the light theme: peach and sky over warm paper."""
    w, h = 1920, 1200
    defs = """
    <filter id="lsoft" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="38"/>
    </filter>
    <filter id="lsoft2" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="11"/>
    </filter>
    <filter id="lhaze" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="60"/>
    </filter>
    <linearGradient id="lwarm" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0" stop-color="#ff6a2a" stop-opacity="0"/>
      <stop offset=".38" stop-color="#ff7a35" stop-opacity=".8"/>
      <stop offset=".62" stop-color="#ffbf8c" stop-opacity=".62"/>
      <stop offset="1" stop-color="#ff6a2a" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="lcool" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7fa6c9" stop-opacity="0"/>
      <stop offset=".45" stop-color="#9dbdd9" stop-opacity=".62"/>
      <stop offset="1" stop-color="#6d93b8" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="lpaper" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#f8f5f0"/>
      <stop offset=".55" stop-color="#f2ece4"/>
      <stop offset="1" stop-color="#e9e1d7"/>
    </linearGradient>
    <radialGradient id="lglow" cx=".68" cy=".38" r=".62">
      <stop offset="0" stop-color="#ffc9a6" stop-opacity=".95"/>
      <stop offset="1" stop-color="#ffd8bd" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lshade" cx=".3" cy=".9" r=".55">
      <stop offset="0" stop-color="#b7a695" stop-opacity=".4"/>
      <stop offset="1" stop-color="#b7a695" stop-opacity="0"/>
    </radialGradient>
    """
    body = f"""
  <rect width="{w}" height="{h}" fill="url(#lpaper)"/>
  <rect width="{w}" height="{h}" fill="url(#lglow)"/>
  <rect width="{w}" height="{h}" fill="url(#lshade)"/>
  <g filter="url(#lsoft)">
    <path d="M-120 980 C 380 760, 720 520, 1080 470 C 1400 425, 1650 300, 2040 120"
          fill="none" stroke="url(#lwarm)" stroke-width="96"/>
    <path d="M-80 300 C 320 420, 760 470, 1120 360 C 1450 260, 1700 330, 2020 520"
          fill="none" stroke="url(#lcool)" stroke-width="128"/>
    <path d="M-100 700 C 400 640, 760 780, 1180 690 C 1520 615, 1760 660, 2020 820"
          fill="none" stroke="#ffffff" stroke-opacity=".85" stroke-width="92"/>
    <path d="M-60 1120 C 500 980, 900 1000, 1300 860 C 1600 755, 1820 760, 2000 900"
          fill="none" stroke="url(#lwarm)" stroke-width="72" opacity=".45"/>
  </g>
  <g filter="url(#lhaze)" opacity=".5">
    <path d="M-100 260 C 460 380, 900 300, 1320 250 C 1620 215, 1820 260, 2020 380"
          fill="none" stroke="#ffffff" stroke-width="120"/>
  </g>
  <g filter="url(#lsoft2)" opacity=".9">
    <path d="M-100 880 C 380 720, 760 600, 1140 540 C 1460 490, 1740 380, 2020 240"
          fill="none" stroke="#ff9a63" stroke-opacity=".32" stroke-width="22"/>
    <path d="M-60 430 C 420 470, 820 420, 1200 330 C 1520 255, 1780 280, 2020 400"
          fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="30"/>
    <path d="M-80 560 C 420 520, 780 600, 1150 520 C 1500 445, 1780 470, 2020 620"
          fill="none" stroke="#ffffff" stroke-opacity=".9" stroke-width="9"/>
    <path d="M-60 760 C 380 690, 820 760, 1210 660 C 1520 580, 1800 610, 2020 700"
          fill="none" stroke="#ff9a63" stroke-opacity=".4" stroke-width="4"/>
  </g>
"""
    svg("bg-streaks-light.svg", w, h, body, defs)


def still_life():
    """Sculptural black vessels on a pale backdrop."""
    w, h = 1920, 960
    defs = """
    <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f2f1ee"/>
      <stop offset=".62" stop-color="#e4e3df"/>
      <stop offset="1" stop-color="#d3d2ce"/>
    </linearGradient>
    <radialGradient id="vignette" cx=".5" cy=".42" r=".75">
      <stop offset=".55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".2"/>
    </radialGradient>
    <linearGradient id="body1" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#101012"/>
      <stop offset=".28" stop-color="#3a3a3d"/>
      <stop offset=".52" stop-color="#131315"/>
      <stop offset=".82" stop-color="#2c2c2f"/>
      <stop offset="1" stop-color="#0b0b0c"/>
    </linearGradient>
    <linearGradient id="body2" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0a0a0b"/>
      <stop offset=".18" stop-color="#262628"/>
      <stop offset=".45" stop-color="#0d0d0e"/>
      <stop offset=".75" stop-color="#333336"/>
      <stop offset="1" stop-color="#08080a"/>
    </linearGradient>
    <linearGradient id="body3" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#141416"/>
      <stop offset=".35" stop-color="#414144"/>
      <stop offset=".62" stop-color="#171719"/>
      <stop offset="1" stop-color="#0a0a0b"/>
    </linearGradient>
    <pattern id="ribs" width="14" height="10" patternUnits="userSpaceOnUse">
      <rect width="14" height="10" fill="#101012"/>
      <rect width="4" height="10" fill="#3d3d40"/>
      <rect x="9" width="2" height="10" fill="#565659" opacity=".7"/>
    </pattern>
    <pattern id="ribs2" width="18" height="10" patternUnits="userSpaceOnUse">
      <rect width="18" height="10" fill="#0d0d0f"/>
      <rect width="6" height="10" fill="#2f2f32"/>
      <rect x="12" width="2" height="10" fill="#4a4a4d" opacity=".6"/>
    </pattern>
    <filter id="blur1"><feGaussianBlur stdDeviation="1.6"/></filter>
    <filter id="blur2"><feGaussianBlur stdDeviation="3.2"/></filter>
    <filter id="shadow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="26"/>
    </filter>
    """
    body = f"""
  <rect width="{w}" height="{h}" fill="url(#paper)"/>
  <rect width="{w}" height="{h}" fill="url(#vignette)"/>
  <g transform="translate(0 120) translate(960 720) scale(1.28) translate(-960 -720)">

  <ellipse cx="360" cy="905" rx="330" ry="42" fill="#000" opacity=".26" filter="url(#shadow)"/>
  <ellipse cx="960" cy="915" rx="330" ry="46" fill="#000" opacity=".3" filter="url(#shadow)"/>
  <ellipse cx="1470" cy="905" rx="230" ry="36" fill="#000" opacity=".26" filter="url(#shadow)"/>

  <g filter="url(#blur1)">
    <path d="M70 700 L70 470 C70 425 130 410 300 410 C470 410 520 425 520 470 L520 700 Z" fill="url(#ribs)"/>
    <path d="M70 700 L70 470 C70 425 130 410 300 410 C470 410 520 425 520 470 L520 700 Z" fill="url(#body3)" opacity=".45"/>
    <ellipse cx="295" cy="412" rx="225" ry="26" fill="#242427"/>
    <ellipse cx="295" cy="412" rx="190" ry="18" fill="#0c0c0e"/>
    <path d="M92 690 L92 486 C92 452 140 440 295 440" fill="none" stroke="#5c5c60" stroke-opacity=".35" stroke-width="6"/>
  </g>

  <g filter="url(#blur2)">
    <path d="M780 800 L780 566 C780 516 808 488 848 470 L880 372 C888 348 906 336 960 336 C1014 336 1032 348 1040 372 L1072 470 C1112 488 1140 516 1140 566 L1140 800 Z" fill="url(#body2)"/>
    <path d="M890 360 C900 344 926 340 960 340 C994 340 1020 344 1030 360" fill="none" stroke="#4c4c50" stroke-opacity=".6" stroke-width="5"/>
    <ellipse cx="960" cy="337" rx="82" ry="13" fill="#0a0a0b"/>
    <path d="M806 792 L806 570 C806 538 824 516 852 498" fill="none" stroke="#5a5a5e" stroke-opacity=".3" stroke-width="8"/>
    <path d="M1114 792 L1114 570 C1114 538 1100 520 1082 504" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="13"/>
  </g>

  <g filter="url(#blur1)">
    <path d="M1290 700 L1290 500 C1290 462 1330 448 1470 448 C1610 448 1650 462 1650 500 L1650 700 Z" fill="url(#ribs2)"/>
    <path d="M1290 700 L1290 500 C1290 462 1330 448 1470 448 C1610 448 1650 462 1650 500 L1650 700 Z" fill="url(#body1)" opacity=".4"/>
    <ellipse cx="1470" cy="450" rx="180" ry="22" fill="#2a2a2d"/>
    <ellipse cx="1470" cy="450" rx="150" ry="15" fill="#0b0b0c"/>
  </g>

  <g filter="url(#blur2)" opacity=".9">
    <path d="M1730 720 L1730 380 C1730 320 1810 300 1900 300 L1920 300 L1920 720 Z" fill="url(#body1)"/>
  </g>
  </g>
"""
    svg("still-life.svg", w, h, body, defs)


def work_payx():
    w, h = 1400, 1100
    defs = """
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e9e8e4"/>
      <stop offset="1" stop-color="#d5d4d0"/>
    </linearGradient>
    <linearGradient id="red" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff2f00"/>
      <stop offset=".45" stop-color="#ee4305"/>
      <stop offset="1" stop-color="#b71d00"/>
    </linearGradient>
    <linearGradient id="black" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#050506"/>
      <stop offset=".3" stop-color="#2b2b2e"/>
      <stop offset=".55" stop-color="#0a0a0b"/>
      <stop offset=".85" stop-color="#242427"/>
      <stop offset="1" stop-color="#050506"/>
    </linearGradient>
    <linearGradient id="pink" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff7ab6"/>
      <stop offset="1" stop-color="#ff0f6b"/>
    </linearGradient>
    <filter id="sh" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="34"/></filter>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
    """
    body = """
  <rect width="1400" height="1100" fill="url(#bg)"/>
  <ellipse cx="720" cy="940" rx="430" ry="56" fill="#000" opacity=".22" filter="url(#sh)"/>

  <g transform="translate(470 180)">
    <path d="M0 720 L0 330 C0 150 130 40 300 40 C470 40 600 150 600 330 L600 720"
          fill="none" stroke="url(#red)" stroke-width="86" stroke-linecap="round"/>
    <path d="M70 720 L70 350 C70 215 160 130 300 130 C440 130 530 215 530 350 L530 720"
          fill="none" stroke="url(#black)" stroke-width="118" stroke-linecap="round"/>
    <ellipse cx="300" cy="722" rx="230" ry="30" fill="#050506" opacity=".5" filter="url(#soft)"/>
  </g>

  <g transform="translate(990 520)">
    <rect x="0" y="0" width="150" height="390" rx="18" fill="url(#black)"/>
    <rect x="66" y="40" width="16" height="250" rx="8" fill="url(#pink)" filter="url(#soft)"/>
    <rect x="70" y="46" width="7" height="236" rx="4" fill="#ffd0e4"/>
  </g>

  <g transform="translate(220 760)">
    <path d="M0 40 C0 130 70 190 160 190 C250 190 320 130 320 40 Z" fill="url(#black)"/>
    <ellipse cx="160" cy="40" rx="160" ry="34" fill="#1c1c1f"/>
    <ellipse cx="160" cy="34" rx="120" ry="24" fill="url(#pink)" opacity=".9" filter="url(#soft)"/>
    <ellipse cx="160" cy="30" rx="86" ry="16" fill="#ffd0e4" opacity=".85"/>
  </g>
"""
    svg("work-payx.svg", w, h, body, defs)


def work_trendwear():
    w, h = 1400, 1100
    defs = """
    <radialGradient id="bg" cx=".5" cy=".45" r=".8">
      <stop offset="0" stop-color="#1b1b1d"/>
      <stop offset="1" stop-color="#070708"/>
    </radialGradient>
    <linearGradient id="silk" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset=".5" stop-color="#cfd6df" stop-opacity=".35"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3a3a3d"/>
      <stop offset=".45" stop-color="#141416"/>
      <stop offset="1" stop-color="#050506"/>
    </linearGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#9aa3ad" stop-opacity=".9"/>
      <stop offset="1" stop-color="#3a3a3d" stop-opacity=".2"/>
    </linearGradient>
    <filter id="b1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26"/></filter>
    <filter id="b2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>
    """
    body = """
  <rect width="1400" height="1100" fill="url(#bg)"/>
  <g filter="url(#b1)">
    <path d="M-100 240 C 300 100 640 330 940 190 C 1160 90 1300 160 1500 60"
          fill="none" stroke="url(#silk)" stroke-width="150"/>
    <path d="M-120 620 C 340 480 620 760 980 600 C 1180 510 1340 560 1520 460"
          fill="none" stroke="url(#silk)" stroke-width="120"/>
    <path d="M-120 940 C 320 820 700 1040 1040 900 C 1240 820 1380 850 1520 780"
          fill="none" stroke="url(#silk)" stroke-width="100"/>
  </g>
  <g filter="url(#b2)">
    <ellipse cx="700" cy="700" rx="300" ry="120" fill="#000" opacity=".5"/>
  </g>
  <g transform="rotate(-22 700 560)">
    <rect x="470" y="380" width="470" height="300" rx="26" fill="url(#card)"/>
    <rect x="470" y="380" width="470" height="300" rx="26" fill="none" stroke="url(#edge)" stroke-width="2"/>
    <rect x="500" y="470" width="120" height="10" rx="5" fill="#8f8f94" opacity=".55"/>
    <rect x="500" y="600" width="300" height="8" rx="4" fill="#8f8f94" opacity=".3"/>
  </g>
"""
    svg("work-trendwear.svg", w, h, body, defs)


def work_ads():
    w, h = 1400, 1100
    defs = """
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#191a1b"/>
      <stop offset="1" stop-color="#0a0a0b"/>
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3c3d40"/>
      <stop offset=".5" stop-color="#1a1b1c"/>
      <stop offset="1" stop-color="#2c2d2f"/>
    </linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#101113"/>
      <stop offset=".6" stop-color="#050506"/>
      <stop offset="1" stop-color="#1a1b1d"/>
    </linearGradient>
    <linearGradient id="orange" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff7a3c"/>
      <stop offset="1" stop-color="#d63a00"/>
    </linearGradient>
    <filter id="sh" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="30"/></filter>
    <filter id="soft"><feGaussianBlur stdDeviation="2"/></filter>
    """
    body = """
  <rect width="1400" height="1100" fill="url(#bg)"/>
  <ellipse cx="700" cy="870" rx="480" ry="80" fill="#000" opacity=".55" filter="url(#sh)"/>
  <g transform="translate(250 260) skewX(-6)">
    <rect x="0" y="380" width="900" height="300" rx="18" fill="url(#metal)" filter="url(#soft)"/>
    <rect x="60" y="0" width="780" height="470" rx="16" fill="url(#screen)" stroke="#3a3b3e" stroke-width="3"/>
    <rect x="60" y="0" width="780" height="470" rx="16" fill="none" stroke="#0a0a0b" stroke-width="10"/>
    <g opacity=".5">
      <rect x="110" y="60" width="250" height="14" rx="7" fill="#5a5b5f"/>
      <rect x="110" y="96" width="160" height="10" rx="5" fill="#3c3d40"/>
      <rect x="110" y="130" width="210" height="10" rx="5" fill="#3c3d40"/>
    </g>
    <g opacity=".8">
      <rect x="500" y="60" width="290" height="330" rx="12" fill="#161719" stroke="#2f3033"/>
      <circle cx="645" cy="200" r="70" fill="url(#orange)" opacity=".9"/>
    </g>
    <rect x="760" y="430" width="300" height="90" rx="10" fill="#0b0b0c"/>
  </g>
  <g transform="translate(120 760) rotate(-12)">
    <rect width="150" height="100" rx="14" fill="#f1f0ed"/>
  </g>
  <g transform="translate(1140 700) rotate(8)">
    <rect width="160" height="120" rx="16" fill="url(#orange)"/>
  </g>
"""
    svg("work-ads.svg", w, h, body, defs)


def work_aquaflow():
    w, h = 1400, 1100
    defs = """
    <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2b2b2c"/>
      <stop offset=".5" stop-color="#141415"/>
      <stop offset="1" stop-color="#08080a"/>
    </linearGradient>
    <filter id="rock">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="4" seed="7"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.35"/></feComponentTransfer>
      <feBlend in="SourceGraphic" mode="overlay"/>
    </filter>
    <linearGradient id="phone" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3a3b3e"/>
      <stop offset=".5" stop-color="#111113"/>
      <stop offset="1" stop-color="#050506"/>
    </linearGradient>
    <linearGradient id="orange" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ff8a4d"/>
      <stop offset="1" stop-color="#c93400"/>
    </linearGradient>
    <filter id="sh" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="34"/></filter>
    """
    body = """
  <rect width="1400" height="1100" fill="url(#stone)"/>
  <rect width="1400" height="1100" fill="url(#stone)" filter="url(#rock)" opacity=".8"/>
  <ellipse cx="760" cy="820" rx="420" ry="90" fill="#000" opacity=".6" filter="url(#sh)"/>

  <g transform="rotate(18 760 560)">
    <rect x="480" y="200" width="420" height="700" rx="52" fill="url(#phone)"/>
    <rect x="480" y="200" width="420" height="700" rx="52" fill="none" stroke="#5b5c60" stroke-width="2" opacity=".7"/>
    <rect x="560" y="300" width="260" height="400" rx="18" fill="#0a0a0b" opacity=".9"/>
    <circle cx="690" cy="470" r="60" fill="url(#orange)" opacity=".85"/>
  </g>

  <g transform="translate(230 250) rotate(-14)">
    <rect x="0" y="0" width="46" height="520" rx="23" fill="#0c0c0d"/>
    <rect x="0" y="0" width="46" height="180" rx="23" fill="url(#orange)"/>
    <rect x="76" y="90" width="34" height="430" rx="17" fill="#101012"/>
    <rect x="76" y="90" width="34" height="130" rx="17" fill="url(#orange)"/>
  </g>
"""
    svg("work-aquaflow.svg", w, h, body, defs)


def work_email():
    w, h = 1400, 1100
    defs = """
    <radialGradient id="bg" cx=".45" cy=".4" r=".85">
      <stop offset="0" stop-color="#1d1d1f"/>
      <stop offset="1" stop-color="#060607"/>
    </radialGradient>
    <linearGradient id="sheet" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3b3b3e"/>
      <stop offset=".5" stop-color="#18181a"/>
      <stop offset="1" stop-color="#0a0a0b"/>
    </linearGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff8a4d" stop-opacity=".9"/>
      <stop offset="1" stop-color="#c93400" stop-opacity=".15"/>
    </linearGradient>
    <filter id="sh" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="38"/></filter>
    """
    body = """
  <rect width="1400" height="1100" fill="url(#bg)"/>
  <ellipse cx="700" cy="800" rx="380" ry="70" fill="#000" opacity=".7" filter="url(#sh)"/>
  <g transform="rotate(-16 700 560)">
    <rect x="360" y="300" width="680" height="440" rx="22" fill="#101012" opacity=".75"/>
    <rect x="390" y="260" width="680" height="440" rx="22" fill="#161618" opacity=".9"/>
    <rect x="420" y="220" width="680" height="440" rx="22" fill="url(#sheet)" stroke="url(#edge)" stroke-width="2"/>
    <path d="M440 260 L760 470 L1080 260" fill="none" stroke="#ff8a4d" stroke-width="3" opacity=".8"/>
    <circle cx="1050" cy="300" r="10" fill="#ee4305"/>
    <rect x="470" y="560" width="220" height="10" rx="5" fill="#8f8f94" opacity=".45"/>
    <rect x="470" y="596" width="150" height="8" rx="4" fill="#8f8f94" opacity=".25"/>
  </g>
"""
    svg("work-email.svg", w, h, body, defs)


def favicon():
    body = """
  <rect width="64" height="64" rx="16" fill="#0e0e0f"/>
  <path d="M16 17 L32 47 L48 17" fill="none" stroke="#ee4305" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
"""
    (OUT / "favicon.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">{body}</svg>',
        encoding="utf-8",
    )
    print("wrote favicon.svg")


if __name__ == "__main__":
    streaks()
    streaks_light()
    still_life()
    work_payx()
    work_trendwear()
    work_ads()
    work_aquaflow()
    work_email()
    favicon()
