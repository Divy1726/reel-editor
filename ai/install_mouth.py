"""Optional local English lip sync for Script to Reel on Windows."""
from pathlib import Path
import hashlib
import shutil
import tempfile
import urllib.request
import zipfile

name = 'Rhubarb-Lip-Sync-1.14.0-Windows'
sha = '62fa416a8d5e382a3828ee4bef358ce520d0b4cabdeaea75a7ac266d098d1fe3'
base = Path(__file__).resolve().parents[1] / '.local' / 'ai'
base.mkdir(parents=True, exist_ok=True)
destination = base / 'rhubarb'
if (destination / 'rhubarb.exe').exists() and (destination / 'res').is_dir():
    print('Offline mouth timing is installed.')
    raise SystemExit
with tempfile.TemporaryDirectory(dir=base) as tmp:
    archive = base / (name + '.zip')
    if not archive.exists():
        archive = Path(tmp) / 'package.zip'
        url = 'https://github.com/DanielSWolf/rhubarb-lip-sync/releases/download/v1.14.0/' + name + '.zip'
        urllib.request.urlretrieve(url, archive)
    if hashlib.sha256(archive.read_bytes()).hexdigest() != sha:
        raise ValueError('Unexpected Rhubarb archive. Check the official release.')
    with zipfile.ZipFile(archive) as z:
        for f in z.namelist():
            if f.startswith(name + '/') and not f.startswith(name + '/extras/'):
                z.extract(f, tmp)
    shutil.copytree(Path(tmp) / name, destination, dirs_exist_ok=True)
print('Installed Rhubarb 1.14.0 locally.')
