import cv2,json,sys
d=sys.argv[1]
for t in json.load(open(d+'/truth.json')):
    if t.get('giro'): p=f'{d}/{t["id"]}.jpg'; cv2.imwrite(p,cv2.rotate(cv2.imread(p),{90:0,180:1,270:2}[t['giro']]),[1,85])
