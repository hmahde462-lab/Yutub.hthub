while read n u; do curl -sSfL "$u" -o el/$n.mp3 || echo FAIL $n; done; ls el | wc -l
