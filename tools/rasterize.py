#!/usr/bin/env python3
"""Rasteriza os frames gravados do jogo real (ops de canvas) em PNGs com PIL."""
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/corrida-video/frames.json'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/corrida-video/frames'
os.makedirs(OUT, exist_ok=True)
data = json.load(open(SRC))
W, H = data['width'], data['height']
BOLD = '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf'
REG = '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf'
fonts = {}
def font(spec):
    m = re.search(r'([\d.]+)px', spec or '')
    size = max(8, int(float(m.group(1)))) if m else 12
    bold = 'bold' in (spec or '')
    key = (size, bold)
    if key not in fonts:
        fonts[key] = ImageFont.truetype(BOLD if bold else REG, size)
    return fonts[key]

def parse_color(c, alpha=1.0):
    if isinstance(c, dict): return None
    c = str(c).strip(); a = int(255 * alpha)
    if c.startswith('#'):
        h = c[1:]
        if len(h) == 3: h = ''.join(ch*2 for ch in h)
        return (int(h[0:2],16), int(h[2:4],16), int(h[4:6],16), a)
    m = re.match(r'rgba?\(([^)]+)\)', c)
    if m:
        p = [x.strip() for x in m.group(1).split(',')]
        r,g,b = (int(float(p[i])) for i in range(3))
        if len(p) > 3: a = int(255 * float(p[3]) * alpha)
        return (r,g,b,a)
    named = {'white':(255,255,255),'black':(0,0,0),'transparent':(0,0,0,0)}
    if c in named:
        v = named[c]; return v if len(v)==4 else v+(a,)
    return (255,255,255,a)

def grad_array(style, bbox):
    x0,y0,x1,y1 = bbox
    h = max(1, y1-y0)
    stops = sorted(style['stops'])
    ys = np.arange(y0, y1, dtype=np.float64)
    gy0, gy1 = style['y0'], style['y1']
    t = np.full(h, 0.5) if gy1 == gy0 else np.clip((ys-gy0)/(gy1-gy0), 0, 1)
    cols = np.array([parse_color(c) for _,c in stops], dtype=np.float64)
    offs = np.array([o for o,_ in stops], dtype=np.float64)
    arr = np.zeros((h, max(1,x1-x0), 4), dtype=np.uint8)
    for ch in range(4):
        arr[:,:,ch] = np.interp(t, offs, cols[:,ch]).astype(np.uint8)[:,None]
    return Image.fromarray(arr, 'RGBA')

def path_bbox(path):
    xs=[]; ys=[]
    for seg in path:
        if seg[0] in ('M','L'): xs.append(seg[1]); ys.append(seg[2])
        elif seg[0]=='E': xs += [seg[1]-seg[3], seg[1]+seg[3]]; ys += [seg[2]-seg[4], seg[2]+seg[4]]
        elif seg[0]=='R': xs += [seg[1], seg[1]+seg[3]]; ys += [seg[2], seg[2]+seg[4]]
    if not xs: return None
    x0=max(0,int(min(xs))-2); y0=max(0,int(min(ys))-2)
    x1=min(W,int(max(xs))+3); y1=min(H,int(max(ys))+3)
    if x1<=x0 or y1<=y0: return None
    return (x0,y0,x1,y1)

def fill_shape(base, path, style, alpha):
    bbox = path_bbox(path)
    if not bbox: return base
    x0,y0,x1,y1 = bbox
    mask = Image.new('L', (x1-x0, y1-y0), 0)
    d = ImageDraw.Draw(mask); pts=[]
    for seg in path:
        if seg[0] in ('M','L'): pts.append((seg[1]-x0, seg[2]-y0))
        elif seg[0]=='E':
            _,x,y,rx,ry = seg; d.ellipse([x-rx-x0,y-ry-y0,x+rx-x0,y+ry-y0], fill=255)
        elif seg[0]=='R':
            _,x,y,w,h,r = seg
            d.rounded_rectangle([min(x,x+w)-x0,min(y,y+h)-y0,max(x,x+w)-x0,max(y,y+h)-y0],
                                radius=max(0,min(r,abs(w)/2-1,abs(h)/2-1)), fill=255)
    if len(pts)>=3: d.polygon(pts, fill=255)
    elif len(pts)==2: d.line(pts, fill=255, width=2)
    if isinstance(style, dict) and style.get('__grad'):
        base.paste(grad_array(style, bbox), (x0,y0), mask)
    else:
        col = parse_color(style, alpha)
        if col[3]==0: return base
        base.paste(Image.new('RGBA',(x1-x0,y1-y0),col), (x0,y0), mask)
    return base

EMOJI = re.compile('[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F]')
for fi, ops in enumerate(data['frames']):
    img = Image.new('RGBA', (W,H), (7,3,15,255))
    d = ImageDraw.Draw(img)
    for op in ops:
        t = op['t']; alpha = op.get('alpha', 1)
        if t == 'rect':
            x,y,w,h = op['x'],op['y'],op['w'],op['h']
            if isinstance(op['style'], dict):
                img = fill_shape(img, [['R',x,y,w,h,0]], op['style'], alpha); d = ImageDraw.Draw(img)
            else:
                col = parse_color(op['style'], alpha)
                if col[3]:
                    if col[3] < 255:
                        layer = Image.new('RGBA',(W,H),(0,0,0,0))
                        ImageDraw.Draw(layer).rectangle([min(x,x+w),min(y,y+h),max(x,x+w),max(y,y+h)], fill=col)
                        img = Image.alpha_composite(img, layer); d = ImageDraw.Draw(img)
                    else:
                        d.rectangle([min(x,x+w),min(y,y+h),max(x,x+w),max(y,y+h)], fill=col)
        elif t == 'fill':
            if op.get('shadow'):
                glow = fill_shape(Image.new('RGBA',(W,H),(0,0,0,0)), op['path'], op['shadow'], 0.5)
                img = Image.alpha_composite(img, glow)
            img = fill_shape(img, op['path'], op['style'], alpha); d = ImageDraw.Draw(img)
        elif t in ('stroke','srect'):
            col = parse_color(op['style'], alpha)
            if t == 'srect':
                d.rectangle([op['x'],op['y'],op['x']+op['w'],op['y']+op['h']], outline=col, width=max(1,int(op.get('lw',1))))
            else:
                pts = [(s[1],s[2]) for s in op['path'] if s[0] in ('M','L')]
                for s in op['path']:
                    if s[0] == 'E':
                        _,x,y,rx,ry = s
                        d.ellipse([x-rx,y-ry,x+rx,y+ry], outline=col, width=max(1,int(op.get('w',1))))
                if len(pts) >= 2:
                    d.line(pts, fill=col, width=max(1,int(op.get('w',1))), joint='curve')
        elif t == 'text':
            text = EMOJI.sub('', op['text']).strip()
            if not text: continue
            anchor = {'left':'ls','center':'ms','right':'rs'}.get(op.get('align','left'),'ls')
            d.text((op['x'],op['y']), text, font=font(op['font']),
                   fill=parse_color(op['style'], alpha), anchor=anchor)
    img.convert('RGB').save(os.path.join(OUT, f'frame-{fi:04d}.png'))
print('frames:', len(data['frames']))
