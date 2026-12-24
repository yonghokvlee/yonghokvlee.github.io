# mk.sh 생성기 시드 이름
cd /tmp/w/docs; python3 $1 $2 /tmp/w/docs/$3 && node shot.js /tmp/w/docs/$3 && python3 photo.py /tmp/w/docs/$3
