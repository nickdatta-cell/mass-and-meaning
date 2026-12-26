# Stills of the drawn halls, for devices without 3D: npm run build; python3 tools/3d/shots.py overview defense food ...  ->  public/things/st-<industry>-<n>.webp   (add ?phone to look at phone screens in .t/r)
import http.server,threading,functools,base64,sys
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='dist')); threading.Thread(target=srv.serve_forever,daemon=True).start()
HELP=[l for l in open('tools/3d/stills.cjs') if l.startswith('const HELP')][0].split('`')[1]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    for a in sys.argv[1:]:
        if a=='overview':
            g=b.new_page(viewport=dict(width=1600,height=900)); g.add_init_script(HELP); g.goto(f'http://127.0.0.1:{srv.server_port}/industries/?dbg'); q='.ix canvas'; g.wait_for_function('(s)=>S(s)',arg=q,timeout=90000); ids=g.evaluate("[...document.querySelectorAll('.ix li a')].map(a=>a.getAttribute('href').split('/').pop())")
            for k,i in enumerate(ids):
                g.evaluate("([q,k])=>{const s=S(q).sc,t=s.tick;s.__t||=t;s.tick=()=>{};s.to=s.at=k;for(let i=0;i<3;i++)s.__t.call(s,1/30)}",[q,k]); g.wait_for_timeout(2500)
                d=g.evaluate("([q,k])=>{const s=S(q).sc;s.to=s.at=k;s.tick=s.__t;F(s,1.2);s.q.forEach(o=>{o.a=-0.45});const d=G(q);s.tick=()=>{};return d}",[q,k]); open(f'public/things/st-ix-{i}.webp','wb').write(base64.b64decode(d.split(',')[1]))
            print('overview',flush=True); g.close(); continue
        if a=='line':
            g=b.new_page(viewport=dict(width=1600,height=900)); g.add_init_script(HELP); g.goto(f'http://127.0.0.1:{srv.server_port}/expertise/?dbg'); g.wait_for_timeout(2500); q='.way canvas'; g.evaluate("document.querySelector('.way').scrollIntoView()"); g.wait_for_function('(s)=>S(s)',arg=q,timeout=90000)
            for kid,th in (('brand','bag'),('website','computer'),('film','camera'),('stand','shop'),('product','terminal'),('packaging','can'),('campaign','megaphone'),('consultancy','compass')):
                g.evaluate("async([q,t])=>{const s=S(q).sc;s.__t||=s.tick;s.tick=()=>{};await s.kind(t)}",[q,th]); g.wait_for_timeout(1500)
                for k,u in enumerate((.05,1.2,2.06,3.24,4.24)):
                    d=g.evaluate("([q,u])=>{const s=S(q).sc;s.tick=s.__t;s.at=s.to=u;F(s,4);const r=[s.at=s.to=u,G(q)][1];s.tick=()=>{};return r}",[q,u]); open(f'public/things/st-ln-{kid}-{k}.webp','wb').write(base64.b64decode(d.split(',')[1]))
            print('line'); g.close(); continue
        if a=='pile':
            g=b.new_page(viewport=dict(width=1600,height=900)); g.add_init_script(HELP); g.goto(f'http://127.0.0.1:{srv.server_port}/?dbg'); g.wait_for_timeout(3000); q='.th canvas'; g.evaluate("document.querySelector('.th').scrollIntoView()"); g.wait_for_function('(s)=>S(s)',arg=q,timeout=90000)
            d=g.evaluate("(q)=>{const s=S(q).sc;s.tick=s.tick.bind(s);s.drop();F(s,9);const d=G(q);s.tick=()=>{};return d}",q); open('public/things/st-pile.webp','wb').write(base64.b64decode(d.split(',')[1])); print('pile'); g.close(); continue
        if a=='contact':
            g=b.new_page(viewport=dict(width=1700,height=950)); g.add_init_script(HELP); g.goto(f'http://127.0.0.1:{srv.server_port}/contact/?dbg'); q='.ct__3d canvas'; g.wait_for_function('(s)=>S(s)',arg=q,timeout=90000); g.evaluate("()=>document.fonts.load('900 100px Söhne')")
            for k in range(8):
                d=g.evaluate("([q,k])=>{const s=S(q).sc,t=s.tick;s.__t||=t;s.tick=()=>{};s.set({step:k,need:k?[1,0,1]:[],have:k>3?[0,1,0,1]:[],text:k?'Say what you do in one line that people repeat.':'',out:'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',aud:'xxxxxxxxxxxxxxxxx',budget:k>4?2:-1,timing:k>5?1:-1,name:''});s.__t.call(s,.016,true);return G(q)}",[q,k]); open(f'public/things/st-ct-{k}.webp','wb').write(base64.b64decode(d.split(',')[1]))
            print('contact'); g.close(); continue
        if a=='test':
            g=b.new_page(viewport=dict(width=1600,height=900)); g.add_init_script(HELP); g.goto(f'http://127.0.0.1:{srv.server_port}/test-your-line/?dbg'); q='.ng canvas'; g.wait_for_function('(s)=>S(s)',arg=q,timeout=90000); g.wait_for_timeout(1500); d=g.evaluate("(q)=>{const s=S(q).sc;s.step('words');F(s,5);const d=G(q);s.tick=()=>{};return d}",q); open('public/things/st-test.webp','wb').write(base64.b64decode(d.split(',')[1])); print('test'); g.close(); continue
        ph=a.endswith('?phone'); i=a.split('?')[0]; g=b.new_page(viewport=dict(width=390,height=844) if ph else dict(width=1600,height=900),is_mobile=ph,has_touch=ph); g.on('pageerror',lambda e:print('ERR',i,e)); g.add_init_script(HELP); q='.hl canvas'
        g.goto(f'http://127.0.0.1:{srv.server_port}/industries/{i}/?dbg'); g.wait_for_timeout(2500); g.evaluate("document.querySelector('.hl').scrollIntoView()"); g.wait_for_function('(s)=>S(s)',arg=q,timeout=90000)
        for k in range(4):
            g.evaluate("([q,k])=>{const s=S(q).sc,t=s.tick;s.__t||=t;s.tick=()=>{};s.to=s.at=k;for(let i=0;i<3;i++)s.__t.call(s,1/30)}",[q,k]); g.wait_for_timeout(2500)
            d=g.evaluate("([q,k])=>{const s=S(q).sc;s.to=s.at=k;s.tick=s.__t;F(s,1.2);s.q.forEach(o=>{o.a=-0.45});const d=G(q);s.tick=()=>{};return d}",[q,k])
            if ph: g.screenshot(path=f'.t/r/p-{i}-{k}.png')
            else: open(f'public/things/st-{i}-{k}.webp','wb').write(base64.b64decode(d.split(',')[1]))
        print(i,'phone' if ph else '',flush=True); g.close()
