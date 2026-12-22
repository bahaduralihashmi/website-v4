# Makes one picture per line in src/catalogue.ts.
# Setup: pip install playwright && playwright install chromium; npm i three@0.170 esbuild in a folder,
# then: TYRE_BUILD_DIR=that-folder python3 scripts/tyre-images/render.py [line numbers]
import subprocess,re,base64,os,sys,time
from playwright.sync_api import sync_playwright
W=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
D=os.environ['TYRE_BUILD_DIR']
subprocess.run(['npx','esbuild',W+'/scripts/tyre-images/scene.js','--bundle',f'--outfile={D}/b.js','--log-level=error'],cwd=D,check=True,env={**os.environ,'NODE_PATH':D+'/node_modules'})
rows=[re.findall(r'"([^"]*)"',l) for l in open(W+'/src/catalogue.ts') if re.match(r'  \["',l)]
only=sys.argv[1:]; rows=[rows[int(i)] for i in only] if only else rows
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(); g.on('pageerror',lambda e:print('ERR',e)); g.set_content('<body></body>'); g.add_script_tag(path=D+'/b.js')
    t=time.time()
    for r in rows:
        d=g.evaluate('t=>draw(t)',dict(brand=r[0],model=r[1],size=r[2],type=r[3]))
        s=re.sub('[^a-z0-9]+','-',f'{r[0]}-{r[1]}-{r[2]}'.lower().replace('+',' plus')); open(f'{W}/public/images/tyres/{s}.webp','wb').write(base64.b64decode(d.split(',')[1]))
    print(len(rows),round(time.time()-t,1),'s'); b.close()
