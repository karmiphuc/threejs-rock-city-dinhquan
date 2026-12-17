"""Package only reviewed source files, then compare an independent rebuild."""
from pathlib import Path
import hashlib, subprocess, sys, tempfile, zipfile

root=Path(__file__).resolve().parent
name="Da-Ba-Chong-1988"
paths=["README.md","build.py","package.py","bake.mjs","src/irradiance.bin",
       "src/frame.html","src/world.js","src/materials.js","src/rocks.js",
       "src/history.js","src/plants.js","src/village.js","src/viewer.js",
       "vendor/THREE-LICENSE.txt","vendor/three.core.js","vendor/three.module.js",
       "tests/replay.html","tests/probe.js","tests/scenarios.py","tests/unpack.py"]
output=root/(name+"-source.zip")
def digest(data):
    return hashlib.sha256(data).hexdigest()

def pack():
    with zipfile.ZipFile(output,"w") as archive:
        for path in sorted(paths):
            info=zipfile.ZipInfo(name+"/"+path,(1988,11,16,0,0,0))
            info.create_system=3
            info.external_attr=0o100644<<16
            archive.writestr(info,(root/path).read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
def verify():
    with tempfile.TemporaryDirectory(dir=root) as directory:
        with zipfile.ZipFile(output) as archive:
            assert archive.testzip() is None
            assert sorted(archive.namelist())==[name+"/"+p for p in sorted(paths)]
            archive.extractall(directory)
        extracted=Path(directory)/name
        subprocess.run([sys.executable,"build.py"],cwd=extracted,check=True)
        rebuilt=(extracted/(name+".html")).read_bytes()
        if rebuilt!=(root/(name+".html")).read_bytes():
            raise ValueError("Rebuilt HTML differs from delivered file")
        print("Rebuild matches",len(paths),"members verified")
    print(digest(output.read_bytes()),output.name,output.stat().st_size)
if __name__=='__main__':
    pack()
    verify()
