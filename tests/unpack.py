"""Extract exact canvas PNG bytes from the replay download, with no image edits."""
from pathlib import Path
from hashlib import sha256
import sys, json, base64, struct
source, target = map(Path,sys.argv[1:3])
data=json.loads(source.read_text(encoding='utf-8'))
report=data["report"]
assert not report['errors'] and 'no remote resources' in report['tests']
expected={'desktop','shoulder','overlook','phone-portrait','phone-landscape',
          'year-1970','year-1988','year-2011','year-2026'}
assert {frame['name'] for frame in report['frames']}==expected
assert len(report['timeline']['samples'])==57
target.mkdir(exist_ok=True)
for frame in report['frames']:
    name=frame['name']
    payload=data['images'][name]
    mime,encoded=payload.split(',',1)
    assert mime=='data:image/png;base64'
    pixels=base64.b64decode(encoded,validate=True)
    assert pixels.startswith(b'\x89PNG\r\n\x1a\n')
    assert list(struct.unpack('>II',pixels[16:24]))==frame['pixels']
    frame['sha256']=sha256(pixels).hexdigest()
    (target/(name+'.png')).write_bytes(pixels)
    print(name,frame["pixels"],frame.get("fps"),frame.get("p95Ms"))
(target/'validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
