from pathlib import Path
import hashlib

def source_files():
    for p in sorted(Path('finalsource').rglob('*')):
        if not p.is_file() or any(part in {'node_modules','dist','.git','.vite','coverage','__pycache__'} for part in p.parts): continue
        if p.name.startswith('.env') and p.name != '.env.example': continue
        if p.suffix in {'.tsbuildinfo','.log','.pyc'}: continue
        yield p

def source_hash():
    h=hashlib.sha256()
    for p in source_files():
        h.update(p.as_posix().encode()+b'\0'+p.read_bytes()+b'\0')
    return 'sha256:'+h.hexdigest()

if __name__ == '__main__': print(source_hash())
