# 화면 문구에 쓰는 한글만 남긴 글꼴을 만든다. 문구를 바꾸면 다시 돌린다. 인자: @fontsource/ibm-plex-sans-kr의 files 폴더 (fonttools와 brotli 필요)
cd "$(dirname "$0")/.."; T=$(python3 -c "import re;print(''.join(sorted(set(re.findall('[\uac00-\ud7a3\u3131-\u318e]',''.join(open('app/'+f+'.js').read() for f in ('textos','privacidad','archivo','app')))))))")
for w in 400 600; do pyftsubset "$1/ibm-plex-sans-kr-korean-$w-normal.woff2" --text="$T" --flavor=woff2 --output-file=app/letras/plex-kr-$w.woff2; done
