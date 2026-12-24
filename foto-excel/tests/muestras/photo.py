# 폰 사진처럼: 원근, 기울기, 그늘, 흐림, 잡음, JPEG. 난이도 0(깨끗)~3(나쁨)
import cv2,numpy as np,sys,json,os
d=sys.argv[1]; T=json.load(open(d+'/truth.json')); rng=np.random.default_rng(7)
for i,t in enumerate(T):
    im=cv2.imread(f'{d}/{t["id"]}.png'); h,w=im.shape[:2]; lv=i%4; t['level']=lv
    W,H=3000,int(3000*max(1.05,h/w*1.02)) if h/w>0.6 else 2300
    W,H=int(W),int(H); s=min(W*.9/w,H*.9/h); pw,ph=w*s,h*s; ox,oy=(W-pw)/2,(H-ph)/2
    j=[0,.012,.03,.05][lv]; dst=np.float32([[ox,oy],[ox+pw,oy],[ox+pw,oy+ph],[ox,oy+ph]])+rng.uniform(-j,j,(4,2)).astype(np.float32)*W
    a=np.deg2rad(rng.uniform(-1,1)*[0,1,2.5,4][lv]); c=np.float32([W/2,H/2]); M=np.float32([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]); dst=((dst-c)@M.T+c).astype(np.float32)
    P=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),dst)
    bg=np.full((H,W,3),(70,95,120),np.uint8); im=cv2.warpPerspective(im,P,(W,H),dst=bg,borderMode=cv2.BORDER_TRANSPARENT,flags=cv2.INTER_AREA)
    if lv:
        g=np.linspace(1,[1,.85,.65,.5][lv],W//8,dtype=np.float32)[None].repeat(H//8,0)
        if lv>1: cv2.ellipse(g,(W//8//3,H//8*3//4),(W//32,H//20),20,0,360,.62,-1); g=cv2.GaussianBlur(g,(0,0),18)
        g=(cv2.resize(g,(W,H))*255).astype(np.uint8); im=cv2.multiply(im,cv2.merge([g]*3),scale=1/255)
        im=cv2.GaussianBlur(im,(0,0),[0,.8,1.5,2.2][lv])
        n=rng.integers(-[0,5,9,14][lv],[1,6,10,15][lv],(H//2,W//2,1),dtype=np.int16); n=cv2.resize(n,(W,H),interpolation=cv2.INTER_NEAREST)[...,None]
        im=np.clip(im.astype(np.int16)+n,0,255).astype(np.uint8)
    cv2.imwrite(f'{d}/{t["id"]}.jpg',im,[1,[95,85,75,62][lv]])
json.dump(T,open(d+'/truth.json','w'),ensure_ascii=False)
