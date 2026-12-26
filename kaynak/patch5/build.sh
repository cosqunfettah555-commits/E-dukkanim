set -e
cd /home/claude
cp tezgah_v91.html tezgah.html && python3 patch5/stitch13.py >/dev/null && python3 patch5/stitch14.py >/dev/null && python3 patch5/stitch15.py
python3 - <<'P'
s=open('/home/claude/tezgah.html').read();i=s.rfind('<script>');j=s.rfind('</script>');open('/tmp/app.js','w').write(s[i+8:j])
P
node --check /tmp/app.js && echo SYNTAX_OK
