"""Assemble a deterministic, file:// safe single HTML. No installs or network."""
from pathlib import Path
from hashlib import sha256
import base64, re
here = Path(__file__).resolve().parent
def read(path):
    return (here / path).read_text(encoding="utf-8")
def vendor(path,digest):
    data=(here/'vendor'/path).read_bytes()
    assert sha256(data).hexdigest()==digest, path+" integrity"
    return data.decode()
license=vendor("THREE-LICENSE.txt","8b378ebe60e2fe500158cb0ac71cb5e8b7d92953c2abcc63a0eb90499653b5bc")
core=vendor("three.core.js","613e370f76638fdef83926642bf256dc9615684922de1ce1f63a8583e5d78578")
module=vendor("three.module.js","104f56145899722094556490d787aae0617cc2fc3382f31df02d724ea1aee341")
# These two pinned r187 modules use only named, unaliased exports.
core=core.replace('\nexport {','\nreturn {')
module=re.sub(r"^import (.*) from './three.core.js';",r"const \1 = core;",module,flags=re.M)
module=re.sub(r"^export .* from './three.core.js';",'',module,flags=re.M)
module=module.replace('\nexport {','\nreturn { ...core,')
bundle="/* "+license+" */\nconst THREE=(()=>{const core=(()=>{"+core+"\n})();\n"+module+"\n})();"
app='\n'.join(read('src/'+p+'.js') for p in ('world','materials','rocks','history','plants','village','viewer'))+'\n'+read('tests/probe.js')
light=(here/'src/irradiance.bin').read_bytes()
assert sha256(light).hexdigest()=='66b94a716bb7f6bb16c6b86f6d1a0c5026569478ca844e786bbbedf3bdf645ec', 'granite bake integrity'
app=app.replace('/* IRRADIANCE */',base64.b64encode(light).decode('ascii'))
assert '</script' not in (bundle+app).lower()
page=read('src/frame.html').replace('/* LIBRARY */',bundle).replace('/* LANDSCAPE */',app)
out=here/'Da-Ba-Chong-1988.html'
out.write_bytes(page.encode())
print(sha256(out.read_bytes()).hexdigest(),out.name,out.stat().st_size)
