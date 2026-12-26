#!/bin/bash
D=/mnt/project-files/fruta/arte; mkdir -p $D/fuente; cp -r /home/user/arte/salida/* $D/; cp /home/user/arte/*.{js,cjs,html,sh} $D/fuente/; cp /tmp/readme.md $D/읽어주세요.md; du -sh $D; ls $D
