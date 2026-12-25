#!/usr/bin/env python3
"""Prepare painted art for the Storybook look. Needs: pip install pillow numpy scipy
Character on a plain green background: python3 tools/cutout.py sprite in.png out.png --height 420 (or --width 360)
Room painting:                       python3 tools/cutout.py room in.png out.jpg --top 100 (pixels cut off the top, at full size)"""
import argparse
from PIL import Image
import numpy as np
from scipy import ndimage

def cut(src,out,h=None,w=None):
    a=np.array(Image.open(src).convert('RGB')).astype(float)
    bg=np.median(np.concatenate([a[:40].reshape(-1,3),a[-40:].reshape(-1,3)]),axis=0)
    d=np.sqrt(((a-bg)**2).sum(2))
    near=d<30
    lab,n=ndimage.label(near)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    mask=np.isin(lab,list(border))
    # pockets of backdrop closed in by the drawing
    sizes=ndimage.sum(np.ones_like(d),lab,range(1,n+1)); means=ndimage.mean(d,lab,range(1,n+1))
    mask|=np.isin(lab,[i+1 for i in range(n) if sizes[i]>600 and means[i]<9])
    alpha=np.where(mask,0.0,1.0)
    edge=ndimage.binary_dilation(mask,iterations=3)&~mask
    alpha[edge]=np.clip((d[edge]-18)/40,0,1)
    # take the green fringe out of the edge pixels
    r,g,b=a[...,0],a[...,1],a[...,2]
    rim=ndimage.binary_dilation(mask,iterations=5)&~mask
    g[rim]=np.minimum(g[rim],np.maximum(r[rim],b[rim]))
    im=Image.fromarray(np.dstack([a,alpha*255]).astype(np.uint8),'RGBA')
    im=im.crop(Image.fromarray((alpha*255).astype(np.uint8)).point(lambda v:255 if v>20 else 0).getbbox())
    s=h/im.height if h else w/im.width
    im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    im.save(out,optimize=True); print(out,im.size)

ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('kind',choices=['sprite','room']); ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--height',type=int); ap.add_argument('--width',type=int); ap.add_argument('--top',type=int,default=0)
a=ap.parse_args()
if a.kind=='sprite':
    if not (a.height or a.width): ap.error('give --height or --width')
    cut(a.src,a.out,h=a.height,w=a.width)
else:
    im=Image.open(a.src).convert('RGB').crop((0,a.top,Image.open(a.src).width,Image.open(a.src).height))
    im.resize((round(864*im.width/im.height),864),Image.LANCZOS).save(a.out,quality=82,optimize=True,progressive=True); print(a.out,Image.open(a.out).size)
