"""Create isolated test inputs for failure handling, without changing browser preferences."""
from pathlib import Path
root=Path(__file__).resolve().parent.parent
production=(root/'Da-Ba-Chong-1988.html').read_text(encoding="utf-8")
out=root/'.local'
out.mkdir(exist_ok=True)
for stem,setup in [
    ('no-webgl',"""const get=HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext=function(k,...args){
 return k==='webgl2'?null:get.call(this,k,...args)
};"""),
    ('reduce',"""const media=window.matchMedia.bind(window);
window.matchMedia=q=>q==='(prefers-reduced-motion: reduce)'?{matches:true,addEventListener(){}}:media(q);""")
]:
    path=out/(stem+'.html')
    path.write_text(production.replace('<script>', '<script>{'+setup+'}</script>\n<script>', 1),encoding='utf-8')
    print(path.name)
