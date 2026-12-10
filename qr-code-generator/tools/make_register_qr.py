"""
La Neuron - Register (Single-Day Workshop) QR generator
Same template as the Feedback / Connect QRs (navy dots, gold-ringed finders,
gold ring + LN logo in the centre, grid-paper card with SCAN pill).

Usage:  python3 make_register_qr.py
Needs:  pip install segno cairosvg   (logo_b64.txt must sit next to this file)
Output: ./out/laneuron-register-qr-large.{svg,png,pdf}   (logo, 2 cm and up)
        ./out/laneuron-register-qr-small.{svg,png,pdf}   (no logo, 1-2 cm)
        ./out/laneuron-register-qr-card.{png,pdf}
"""
import math, os, segno, cairosvg

URL      = "https://laneuron.org/register"
SHOW_URL = "laneuron.org/register"
NAME     = "laneuron-register-qr"
OUT      = "out"

NAVY, NAVY_DARK, INK, GREY = "#1B2A63", "#111827", "#0F172A", "#475569"
HERE = os.path.dirname(os.path.abspath(__file__))
LOGO = open(os.path.join(HERE, "logo_b64.txt")).read().strip()
LOGO_W, LOGO_H = 583, 686

GOLD_DEF = ('<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">'
            '<stop offset="0" stop-color="#F4D07A"/><stop offset="1" stop-color="#E0B33C"/></linearGradient>')


def qr_group(size=1200.0, small=False):
    """QR body as SVG elements, drawn in a size x size box (4-module quiet zone)."""
    qr = segno.make(URL, error="q", micro=False, boost_error=False)
    mat = [list(r) for r in qr.matrix]
    n = len(mat)
    m = size / (n + 8)
    o = 4 * m
    c = n / 2
    ring_r = 3.5 * m
    out = []

    def finder(i, j):
        return (i < 7 and j < 7) or (i < 7 and j >= n - 7) or (i >= n - 7 and j < 7)

    for i in range(n):
        for j in range(n):
            if not mat[i][j] or finder(i, j):
                continue
            if not small and math.hypot(j + .5 - c, i + .5 - c) < ring_r / m + 0.9:
                continue  # under the centre ring
            r = 0.5 if small else 0.47
            out.append(f'<circle cx="{o+(j+.5)*m:.2f}" cy="{o+(i+.5)*m:.2f}" r="{r*m:.2f}" fill="{NAVY}"/>')

    for (fi, fj) in [(0, 0), (0, n - 7), (n - 7, 0)]:
        x, y = o + fj * m, o + fi * m
        out.append(f'<rect x="{x+.5*m:.2f}" y="{y+.5*m:.2f}" width="{6*m:.2f}" height="{6*m:.2f}" rx="{1.4*m:.2f}" fill="none" stroke="{NAVY}" stroke-width="{m:.2f}"/>')
        out.append(f'<rect x="{x+2*m:.2f}" y="{y+2*m:.2f}" width="{3*m:.2f}" height="{3*m:.2f}" rx="{.7*m:.2f}" fill="{NAVY}"/>')
        out.append(f'<rect x="{x-.1*m:.2f}" y="{y-.1*m:.2f}" width="{7.2*m:.2f}" height="{7.2*m:.2f}" rx="{1.8*m:.2f}" fill="none" stroke="url(#gold)" stroke-width="{.3*m:.2f}"/>')

    if small:
        return "\n".join(out), qr
    cx = o + c * m
    out.append(f'<circle cx="{cx:.2f}" cy="{cx:.2f}" r="{ring_r:.2f}" fill="#fff" stroke="url(#gold)" stroke-width="{.45*m:.2f}"/>')
    lh = 4.4 * m
    lw = lh * LOGO_W / LOGO_H
    out.append(f'<image x="{cx-lw/2:.2f}" y="{cx-lh/2:.2f}" width="{lw:.2f}" height="{lh:.2f}" '
               f'href="data:image/png;base64,{LOGO}" preserveAspectRatio="xMidYMid meet"/>')
    return "\n".join(out), qr


def qr_only_svg(small=False):
    body, _ = qr_group(1200, small)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">'
            f'<defs>{GOLD_DEF}</defs><rect width="1200" height="1200" fill="#fff"/>\n{body}\n</svg>')


# ---- simple line icons (24x24 grid, stroked) -------------------------------
ICONS = {
    "Science": '<path d="M9 3h6M10 3v6.5L4.6 18.2A2 2 0 0 0 6.3 21h11.4a2 2 0 0 0 1.7-2.8L14 9.5V3M7.2 15h9.6"/>',
    "Tech":    '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>'
               '<path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    "Engineering": None,   # cog built below
    "Art":     '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-.6-.3-1-.6-1.4-.3-.4-.6-.8-.6-1.4 0-1.1.9-2 2-2h2.4'
               'A3.8 3.8 0 0 0 21 10.4C21 6.3 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2"/>'
               '<circle cx="10.5" cy="7" r="1.2"/><circle cx="15.5" cy="7.5" r="1.2"/>',
    "Maths":   '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M6.5 8.5h4M8.5 6.5v4M13.5 8.5h4'
               'M7 14.5l3 3M10 14.5l-3 3M13.5 15h4M13.5 17.5h4"/>',
}


def cog_path():
    pts = []
    teeth = 8
    for k in range(teeth * 4):
        a = 2 * math.pi * k / (teeth * 4)
        r = 9 if (k % 4) in (1, 2) else 6.8
        pts.append((12 + r * math.cos(a), 12 + r * math.sin(a)))
    d = "M" + " L".join(f"{x:.2f} {y:.2f}" for x, y in pts) + "Z"
    return f'<path d="{d}" stroke-linejoin="round"/><circle cx="12" cy="12" r="3"/>'


ICONS["Engineering"] = cog_path()


def card_svg():
    W, H = 1621, 2296
    p = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
         f'<defs>{GOLD_DEF}<pattern id="grid" width="65" height="65" patternUnits="userSpaceOnUse">'
         f'<path d="M65 0H0V65" fill="none" stroke="#E4E8F6" stroke-width="2"/></pattern></defs>',
         f'<rect width="{W}" height="{H}" fill="#FBFCFF"/><rect width="{W}" height="{H}" fill="url(#grid)"/>',
         f'<rect x="42" y="40" width="{W-84}" height="{H-80}" rx="90" fill="none" stroke="{NAVY}" stroke-width="10"/>',
         f'<rect x="62" y="60" width="{W-124}" height="{H-120}" rx="72" fill="none" stroke="#E8C25A" stroke-width="3"/>']
    font = "font-family=\"DM Sans, Inter, sans-serif\""

    # pill
    pw, ph, py = 570, 86, 123
    px = (W - pw) / 2
    p.append(f'<rect x="{px}" y="{py}" width="{pw}" height="{ph}" rx="{ph/2}" fill="url(#gold)" stroke="{NAVY_DARK}" stroke-width="5"/>')
    p.append(f'<text x="{W/2}" y="{py+57}" text-anchor="middle" {font} font-size="40" font-weight="700" '
             f'letter-spacing="9" fill="{NAVY_DARK}">SCAN · REGISTER</text>')
    # title + Polish line
    p.append(f'<text x="{W/2}" y="322" text-anchor="middle" {font} font-size="88" font-weight="700" '
             f'letter-spacing="-2" fill="{INK}">Book a Single-Day Workshop</text>')
    p.append(f'<text x="{W/2}" y="393" text-anchor="middle" {font} font-size="44" font-weight="600" '
             f'fill="{GREY}">Zapisz dziecko na warsztat jednodniowy · wiek 3–14</text>')

    # QR panel with offset shadow
    qx, qy, qs = 230, 445, 1160
    p.append(f'<rect x="{qx+22}" y="{qy+22}" width="{qs}" height="{qs}" rx="110" fill="{NAVY_DARK}"/>')
    p.append(f'<rect x="{qx}" y="{qy}" width="{qs}" height="{qs}" rx="110" fill="#fff" stroke="{NAVY}" stroke-width="7"/>')
    body, _ = qr_group(1200)
    sc = (qs - 40) / 1200  # quiet zone of the QR gives the inner padding
    p.append(f'<g transform="translate({qx+20},{qy+20}) scale({sc:.5f})">{body}</g>')

    # STEAM icon row
    names = ["Science", "Tech", "Engineering", "Art", "Maths"]
    bs, by = 142, 1722
    for k, name in enumerate(names):
        cx = 272 + 265 * k
        x = cx - bs / 2
        fill = "url(#gold)" if k == 0 else "#fff"
        p.append(f'<rect x="{x+10}" y="{by+10}" width="{bs}" height="{bs}" rx="36" fill="{NAVY_DARK}"/>')
        p.append(f'<rect x="{x}" y="{by}" width="{bs}" height="{bs}" rx="36" fill="{fill}" stroke="{NAVY}" stroke-width="6"/>')
        s = 3.0
        p.append(f'<g transform="translate({cx-12*s},{by+bs/2-12*s}) scale({s})" fill="none" stroke="{NAVY_DARK}" '
                 f'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</g>')
        p.append(f'<text x="{cx}" y="{by+bs+66}" text-anchor="middle" {font} font-size="38" font-weight="700" '
                 f'fill="{NAVY}">{name}</text>')

    # footer
    p.append(f'<text x="{W/2}" y="2040" text-anchor="middle" {font} font-size="40" font-weight="600" '
             f'fill="{GREY}">Choose “Single Day Workshop” in the form</text>')
    p.append(f'<circle cx="440" cy="2163" r="13" fill="#E8C25A"/><circle cx="{W-440}" cy="2163" r="13" fill="#E8C25A"/>')
    p.append(f'<text x="{W/2}" y="2178" text-anchor="middle" font-family="Courier 10 Pitch, Courier, monospace" '
             f'font-size="50" font-weight="700" fill="{NAVY}">{SHOW_URL}</text>')
    p.append("</svg>")
    return "\n".join(p)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for small, name in [(False, NAME + "-large"), (True, NAME + "-small")]:
        q = qr_only_svg(small)
        open(f"{OUT}/{name}.svg", "w").write(q)
        cairosvg.svg2png(bytestring=q.encode(), write_to=f"{OUT}/{name}.png", output_width=3000, output_height=3000)
        cairosvg.svg2pdf(bytestring=q.encode(), write_to=f"{OUT}/{name}.pdf")
    c = card_svg()
    cairosvg.svg2png(bytestring=c.encode(), write_to=f"{OUT}/{NAME}-card.png", scale=2)
    cairosvg.svg2pdf(bytestring=c.encode(), write_to=f"{OUT}/{NAME}-card.pdf")
    print("done ->", URL)
