import random
random.seed(7)
OUT='/home/user/geoias-site/img/cenas/panorama-cidade.svg'
W,H=1600,380; B=300  # B = base dos prédios (calçada)
CREME='#f4ebdd'; BRANCO='#fbf7ee'; TELHA='#a8442a'; TELHA2='#8f3a22'; AZUL='#2f5a8a'; AMAR='#f2c230'
FACHADAS=['#f4ebdd','#f1dca0','#e9c9a7','#f4ebdd','#dfe6d2','#f4ebdd']
PORTAS=['#2f5a8a','#3f6e34','#a8442a','#2f5a8a','#8a5a2b']
o=[]
a=o.append
a(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMax slice">')
a('''<defs>
<linearGradient id="rio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb2bd"/><stop offset="1" stop-color="#5e97a6"/></linearGradient>
<linearGradient id="serra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f9663"/><stop offset="1" stop-color="#5a8150"/></linearGradient>
<pattern id="pedras" width="28" height="14" patternUnits="userSpaceOnUse"><rect width="28" height="14" fill="#9a4a2e"/><ellipse cx="7" cy="4" rx="6" ry="3" fill="#a9573a"/><ellipse cx="21" cy="11" rx="6" ry="3" fill="#a9573a"/></pattern>
</defs>''')
# sol e nuvens e pássaros
a(f'<circle cx="1330" cy="70" r="34" fill="{AMAR}" opacity="0.9"/><circle cx="1330" cy="70" r="50" fill="{AMAR}" opacity="0.12"/>')
def nuvem(x,y,s):
    return f'<g transform="translate({x} {y}) scale({s})" fill="#fbf7ee" opacity="0.22"><ellipse cx="0" cy="0" rx="40" ry="12"/><ellipse cx="22" cy="-8" rx="24" ry="14"/><ellipse cx="-18" cy="-5" rx="18" ry="10"/></g>'
a(nuvem(220,60,1)+nuvem(760,40,0.8)+nuvem(1120,95,0.7))
a('<g fill="none" stroke="#f4ebdd" stroke-width="2" stroke-linecap="round" opacity="0.6"><path d="M430 70 q6 -6 12 0 q6 -6 12 0"/><path d="M462 58 q5 -5 10 0 q5 -5 10 0"/><path d="M980 82 q6 -6 12 0 q6 -6 12 0"/></g>')
# Serra Dourada ao fundo (camadas)
a('<path d="M0 170 L70 140 L130 152 L210 112 L290 140 L360 118 L450 150 L540 108 L620 132 L700 100 L800 138 L880 116 L960 146 L1050 104 L1140 136 L1230 112 L1320 144 L1410 120 L1500 140 L1600 118 V380 H0 Z" fill="url(#serra)" opacity="0.85"/>')
a('<path d="M0 210 Q140 170 280 196 Q420 222 560 190 Q700 160 840 196 Q980 226 1120 192 Q1260 162 1400 194 Q1500 214 1600 190 V380 H0 Z" fill="#4c7046"/>')
a('<path d="M0 246 Q200 222 400 240 Q600 258 800 236 Q1000 216 1200 238 Q1400 258 1600 234 V380 H0 Z" fill="#3d5f37"/>')
# árvores pequenas no morro
for x in range(30,1600,70):
    y=232+random.randint(-14,8)
    a(f'<circle cx="{x}" cy="{y}" r="{random.randint(7,11)}" fill="#355a30"/>')

def casa(x,w,h,telha=None,fach=None,porta=None,sobrado=False):
    telha=telha or random.choice([TELHA,TELHA2]); fach=fach or random.choice(FACHADAS); porta=porta or random.choice(PORTAS)
    y=B-h; s=[]
    s.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fach}"/>')
    s.append(f'<rect x="{x+w-6}" y="{y}" width="6" height="{h}" fill="#000" opacity="0.06"/>')
    s.append(f'<polygon points="{x-6},{y} {x+w+6},{y} {x+w-8},{y-15} {x+8},{y-15}" fill="{telha}"/>')
    s.append(f'<path d="M{x-6} {y} H{x+w+6}" stroke="#5a2a18" stroke-width="2" opacity="0.5"/>')
    s.append(f'<rect x="{x}" y="{B-7}" width="{w}" height="7" fill="{porta}" opacity="0.9"/>')
    # janelas com moldura
    n=max(1,int((w-14)//22))
    xs=[x+10+i*((w-30)/max(1,n-1) if n>1 else 0) for i in range(n)] if n>1 else [x+w/2-6]
    linhas=[y+10] + ([y+h/2+4] if sobrado else [])
    for ly in linhas:
        for wx in xs:
            s.append(f'<rect x="{wx-1.5}" y="{ly-1.5}" width="15" height="19" fill="{BRANCO}"/><rect x="{wx}" y="{ly}" width="12" height="16" fill="{porta}"/>')
    # porta
    s.append(f'<path d="M{x+w/2-7} {B-7} V{B-26} Q{x+w/2} {B-33} {x+w/2+7} {B-26} V{B-7} Z" fill="{porta}"/>')
    return ''.join(s)
def lampiao(x):
    return f'<g><rect x="{x}" y="{B-46}" width="3" height="46" fill="#2b2118"/><path d="M{x-4} {B-46} h11 l-2 -10 h-7 z" fill="#2b2118"/><rect x="{x-2}" y="{B-55}" width="7" height="8" fill="#ffd84a" opacity="0.9"/></g>'
def ipe(x,s=1):
    return f'''<g transform="translate({x} {B}) scale({s})"><path d="M-3 0 V-58 M0 -40 L-16 -58 M0 -46 L14 -66" stroke="#5c3a26" stroke-width="6" stroke-linecap="round"/>
<circle cx="-20" cy="-64" r="18" fill="{AMAR}"/><circle cx="18" cy="-70" r="20" fill="{AMAR}"/><circle cx="-2" cy="-86" r="21" fill="#e8b21a"/><circle cx="4" cy="-62" r="14" fill="#f7d35a"/>
<circle cx="-8" cy="-78" r="3" fill="#fff4c2"/><circle cx="16" cy="-76" r="2.5" fill="#fff4c2"/><circle cx="-22" cy="-62" r="2.5" fill="#fff4c2"/></g>'''
def buriti(x,s=1):
    return f'''<g transform="translate({x} {B}) scale({s})"><rect x="-3" y="-90" width="6" height="90" fill="#7a5a3a"/><path d="M-3 -70 h6 M-3 -50 h6 M-3 -30 h6" stroke="#5c3a26" stroke-width="2"/>
<path d="M0 -90 L-28 -104 M0 -90 L-22 -74 M0 -90 L28 -104 M0 -90 L22 -74 M0 -90 L0 -118 M0 -90 L-16 -114 M0 -90 L16 -114" stroke="#3f6e34" stroke-width="7" stroke-linecap="round"/>
<circle cx="-4" cy="-86" r="3.5" fill="#a8442a"/><circle cx="4" cy="-86" r="3.5" fill="#a8442a"/></g>'''
def pessoa(x,cor):
    return f'<g><circle cx="{x}" cy="{B-28}" r="5" fill="#5c3a26"/><path d="M{x-6} {B-4} L{x-5} {B-22} Q{x} {B-26} {x+5} {B-22} L{x+6} {B-4} Z" fill="{cor}"/></g>'

# ---------- cena da esquerda para a direita ----------
x=0
a(casa(4,62,48)); a(casa(72,54,40)); a(buriti(146,0.95))
# Igreja da Boa Morte
a(f'''<g>
<rect x="176" y="168" width="150" height="132" fill="{BRANCO}"/>
<rect x="318" y="168" width="8" height="132" fill="#000" opacity="0.06"/>
<path d="M176 168 Q204 138 224 148 Q251 110 278 148 Q298 138 326 168 Z" fill="{BRANCO}"/>
<path d="M176 168 Q204 138 224 148 Q251 110 278 148 Q298 138 326 168" fill="none" stroke="#e6d6bb" stroke-width="4"/>
<rect x="234" y="96" width="34" height="34" fill="{BRANCO}"/><polygon points="230,96 272,96 251,74" fill="{TELHA}"/>
<rect x="249" y="56" width="4" height="18" fill="#2b2118"/><rect x="243" y="62" width="16" height="4" fill="#2b2118"/>
<path d="M243 130 V112 Q251 102 259 112 V130 Z" fill="{AZUL}"/>
<rect x="176" y="168" width="10" height="132" fill="#e6d6bb"/><rect x="316" y="168" width="10" height="132" fill="#e6d6bb"/>
<rect x="176" y="232" width="150" height="5" fill="#e6d6bb"/>
<path d="M236 300 V254 Q251 236 266 254 V300 Z" fill="{AZUL}"/><path d="M236 300 V254 Q251 236 266 254" fill="none" stroke="#e6d6bb" stroke-width="4"/>
<rect x="198" y="186" width="14" height="24" fill="{AZUL}"/><rect x="290" y="186" width="14" height="24" fill="{AZUL}"/>
<rect x="196" y="252" width="14" height="22" fill="{AZUL}"/><rect x="292" y="252" width="14" height="22" fill="{AZUL}"/>
<circle cx="251" cy="186" r="9" fill="none" stroke="{AMAR}" stroke-width="3"/>
<rect x="168" y="294" width="166" height="6" fill="#d4bf9a"/></g>''')
a(lampiao(346)); a(casa(362,58,46,sobrado=False)); a(casa(426,70,70,sobrado=True))
a('<g transform="translate(90 0)">')
# Chafariz de Cauda
a(f'''<g>
<path d="M566 300 V214 Q566 198 582 198 Q594 168 622 156 Q650 168 662 198 Q678 198 678 214 V300 Z" fill="{BRANCO}"/>
<path d="M566 214 Q566 198 582 198 Q594 168 622 156 Q650 168 662 198 Q678 198 678 214" fill="none" stroke="#e6d6bb" stroke-width="5"/>
<circle cx="576" cy="212" r="7" fill="none" stroke="#d4bf9a" stroke-width="3"/><circle cx="668" cy="212" r="7" fill="none" stroke="#d4bf9a" stroke-width="3"/>
<path d="M612 156 L622 140 L632 156 Z" fill="{TELHA}"/><circle cx="622" cy="136" r="4" fill="{AMAR}"/>
<rect x="592" y="204" width="60" height="42" rx="5" fill="#e6d6bb"/><rect x="598" y="210" width="48" height="30" rx="3" fill="{AZUL}" opacity="0.85"/>
<path d="M604 248 Q603 260 606 270 M622 248 Q621 260 624 270 M640 248 Q639 260 642 270" stroke="#8fbcc4" stroke-width="3" fill="none" stroke-linecap="round"/>
<rect x="556" y="272" width="132" height="28" rx="3" fill="#d9c7a3"/><rect x="562" y="276" width="120" height="7" fill="#8fbcc4"/></g>''')
a('</g>')
a(pessoa(790,'#a8442a'))
a(ipe(806,0.9))
# Casa de Cora Coralina ("Casa Velha da Ponte"), na beira do Rio Vermelho, colada na ponte
a(f'''<g><rect x="834" y="214" width="136" height="86" fill="#f1dca0"/><rect x="962" y="214" width="8" height="86" fill="#000" opacity="0.06"/>
<polygon points="826,214 978,214 962,194 842,194" fill="{TELHA2}"/><path d="M826 214 H978" stroke="#5a2a18" stroke-width="2" opacity="0.5"/>
{''.join(f'<rect x="{wx-1.5}" y="228.5" width="15" height="21" fill="{BRANCO}"/><rect x="{wx}" y="230" width="12" height="18" fill="{AZUL}"/>' for wx in (846,872,924,950))}
<path d="M893 300 V266 Q902 256 911 266 V300 Z" fill="{AZUL}"/>
<rect x="844" y="262" width="12" height="18" fill="{AZUL}"/><rect x="948" y="262" width="12" height="18" fill="{AZUL}"/>
<rect x="834" y="294" width="136" height="6" fill="{AZUL}" opacity="0.9"/></g>''')
a('<g transform="translate(270 0)">')
# Rio Vermelho com a Ponte da Lapa (a ponte atravessa o rio, com os pés dentro da água)
a(f'''<g>
<path d="M700 300 Q800 292 900 300 L930 380 L676 380 Z" fill="url(#rio)"/>
<path d="M706 290 H896 V352 H866 Q866 314 801 314 Q736 314 736 352 H706 Z" fill="#d9c7a3"/>
<path d="M736 352 Q736 314 801 314 Q866 314 866 352" fill="none" stroke="#b39b72" stroke-width="3"/>
<path d="M706 300 H896" stroke="#c4ae86" stroke-width="2"/>
<g stroke="#c4ae86" stroke-width="1.5"><path d="M712 316 H730 M712 332 H730 M872 316 H890 M872 332 H890"/></g>
<rect x="706" y="352" width="30" height="8" fill="#5e97a6" opacity="0.6"/><rect x="866" y="352" width="30" height="8" fill="#5e97a6" opacity="0.6"/>
<path d="M746 360 Q801 344 856 360" fill="none" stroke="#d9c7a3" stroke-width="3" opacity="0.35"/>
<path d="M690 368 H730 M770 372 H830 M872 366 H916" stroke="{BRANCO}" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
<rect x="702" y="282" width="198" height="8" fill="{BRANCO}"/><rect x="702" y="272" width="198" height="4" fill="{AZUL}"/>
<g fill="{BRANCO}">{''.join(f'<rect x="{px}" y="276" width="4" height="6"/>' for px in range(708,900,18))}</g>
{pessoa(820,'#3f6e34').replace('cy="272"','cy="254"').replace(f'M814 296','M814 278') if False else ''}
</g>''')
a('</g>')
a('<g transform="translate(270 0)">')
# Cruz do Anhanguera
a(f'''<g><rect x="912" y="272" width="50" height="28" fill="#d9c7a3"/><rect x="918" y="262" width="38" height="12" fill="#c9b18a"/>
<path d="M912 282 H962 M912 291 H962 M930 272 V300 M946 272 V300" stroke="#b39b72" stroke-width="1.5"/>
<rect x="932" y="180" width="11" height="84" fill="#6b4a2b"/><rect x="912" y="200" width="51" height="10" fill="#6b4a2b"/>
<path d="M936 184 V260 M915 204 H960" stroke="#8a6440" stroke-width="1.5"/></g>''')
a('</g>')
a(buriti(1256,0.8))
a('<g transform="translate(-594 0)">')
# Museu das Bandeiras
win=''.join(f'<rect x="{wx-1.5}" y="{wy-1.5}" width="15" height="21" fill="#e6d6bb"/><rect x="{wx}" y="{wy}" width="12" height="18" fill="{AZUL}"/>' for wx in (1036,1062,1088,1140,1166,1192) for wy in (196,246))
a(f'''<g><rect x="1020" y="182" width="200" height="118" fill="{BRANCO}"/><rect x="1212" y="182" width="8" height="118" fill="#000" opacity="0.06"/>
<polygon points="1012,182 1228,182 1206,158 1034,158" fill="{TELHA}"/><path d="M1012 182 H1228" stroke="#5a2a18" stroke-width="2" opacity="0.5"/>
<rect x="1020" y="228" width="200" height="5" fill="#e6d6bb"/>{win}
<path d="M1110 300 V264 Q1120 252 1130 264 V300 Z" fill="{AZUL}"/>
<rect x="1110" y="194" width="20" height="26" fill="{AZUL}"/><rect x="1104" y="218" width="32" height="4" fill="#2b2118"/>
<rect x="1118" y="128" width="3" height="30" fill="#5c4c3c"/><path d="M1121 130 L1142 130 L1142 145 L1121 145 Z" fill="#3f8a3a"/><rect x="1121" y="134" width="21" height="2.5" fill="{AMAR}"/><rect x="1121" y="139" width="21" height="2.5" fill="{AMAR}"/>
<rect x="1014" y="294" width="212" height="6" fill="#d4bf9a"/></g>''')
a('</g>')
a(pessoa(1284,'#2f5a8a'))
a('<g transform="translate(40 0)">')
# Coreto
a(f'''<g><rect x="1270" y="266" width="76" height="34" rx="3" fill="{BRANCO}"/><rect x="1270" y="292" width="76" height="8" fill="{AZUL}"/>
<rect x="1275" y="240" width="4" height="26" fill="{BRANCO}"/><rect x="1294" y="240" width="4" height="26" fill="{BRANCO}"/><rect x="1318" y="240" width="4" height="26" fill="{BRANCO}"/><rect x="1337" y="240" width="4" height="26" fill="{BRANCO}"/>
<path d="M1276 256 H1340" stroke="{AZUL}" stroke-width="2"/>
<rect x="1266" y="234" width="84" height="6" fill="{AZUL}"/><path d="M1272 234 Q1308 196 1344 234 Z" fill="#d9dde0"/><path d="M1290 234 Q1308 206 1326 234" fill="none" stroke="#c1c7cc" stroke-width="2"/>
<rect x="1306" y="190" width="4" height="12" fill="#d9dde0"/><circle cx="1308" cy="188" r="3" fill="{AMAR}"/>
<path d="M1282 288 Q1288 278 1294 288 Z M1302 288 Q1308 278 1314 288 Z M1322 288 Q1328 278 1334 288 Z" fill="{AZUL}"/></g>''')
a('</g>')
a(ipe(1424,0.85)); a(casa(1452,60,48)); a(casa(1520,52,40)); a(buriti(1590,0.85))
# calçada e rua de pedra
a(f'<rect x="0" y="{B}" width="972" height="8" fill="#2f4a2b"/><rect x="1170" y="{B}" width="{W-1170}" height="8" fill="#2f4a2b"/>')
a(f'<path d="M0 308 H972 L948 380 H0 Z" fill="url(#pedras)"/><path d="M1170 308 H{W} V380 H1198 Z" fill="url(#pedras)"/>')
a(f'<rect x="0" y="308" width="972" height="4" fill="#000" opacity="0.12"/><rect x="1170" y="308" width="{W-1170}" height="4" fill="#000" opacity="0.12"/>')
a('</svg>')
open(OUT,'w').write('\n'.join(o)+'\n')
print('ok')
