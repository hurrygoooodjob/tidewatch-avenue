"""Generate the Pages entry point or a self-contained offline version."""
import argparse, base64, json
from pathlib import Path
P=Path(__file__).resolve().parent
def text(f): return (P/f).read_text(encoding='utf-8')
def classic():
    src=text("vendor/three.module.min.js")
    body,names=src.rsplit('export{',1)
    pairs=[]
    for item in names.split('}')[0].split(','):
        local,*aliases=item.strip().split(' as ')
        if local: pairs.append(aliases[0]+':'+local if aliases else local)
    return 'var THREE=(function(){'+body+'\nreturn {'+','.join(pairs)+'};})();'
def build(offline=False):
    css='\n'.join(text('src/'+p+'.css') for p in ['pixel','hud','lineup','controls','watch-hud','combat','sortie','focus','phone','phone-menus','pad-editor'])
    css=css.replace('FONT_DATA',base64.b64encode((P/'vendor/fusion-zh.woff2').read_bytes()).decode())
    code='\n'.join(text('src/'+p+'.js') for p in ['city','cars','crew','hands','raiders','bestiary','devices','street','world','actors','effects','lens','crossing','hud','rehearsal','melee-fx','blades','lineup','controls','jump','watch-hud','spell-guides','targeting','dodge','carrier','atmosphere','soundscape','mixer','score','sound','battle-audio','chimes','district','bridgeGarden','foundry','airportDam','encounters','feedback','sortie','terrain','routes','weather','bays','works','summits','orbit','architecture','horizon','skyline','local-props','height','rooms','layout','venues','vault','storeys','crown','interior-art','hunt','indoors','courts','survey','airraid','combat','focus','phone','pad-editor','mouse','main'])
    # Pages requests only the selected map. The optional offline file embeds all eight.
    sheet=json.loads(text('music/cues.json'))
    assert len(sheet)==9
    code='const scoreSheet='+json.dumps(sheet,ensure_ascii=False)+';\n'+code
    music='' if not offline else ''.join(f'<script type="application/octet-stream" id="score-{i}">'+base64.b64encode((P/f'music/{i:02}.mp3').read_bytes()).decode()+'</script>' for i in range(1,9))
    script=classic()+"\n;(()=>{\n'use strict';\n"+code+"\n})();"
    assert '</script' not in script
    licenses='<!--\n'+'\n'.join(text('vendor/'+f) for f in ['LICENSE-cinderwatch.txt','LICENSE-three.txt','FONT-LICENSES.txt']).replace('--','–')+'\n-->'
    out=text('src/index.html').replace('<script>GAME_HERE',music+'<script>GAME_HERE').replace('</head>',licenses+'</head>').replace('STYLE_HERE',css).replace('GAME_HERE',script)
    target=P/('offline.html' if offline else 'index.html')
    target.write_text(out,encoding='utf-8')
    print(target.name,target.stat().st_size)
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--offline',action='store_true')
    build(parser.parse_args().offline)
