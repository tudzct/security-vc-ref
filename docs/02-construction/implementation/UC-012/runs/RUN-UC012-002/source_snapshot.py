"""Hash the non-ignored source bundle; emit immutable timer evidence on request."""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[6]
HERE = Path(__file__).resolve().parent
paths = sorted(set(subprocess.check_output(
    ['git', 'ls-files', '--cached', '--others', '--exclude-standard', 'finalsource'],
    cwd=ROOT, text=True).splitlines()))
files = [{'path': p, 'sha256': hashlib.sha256((ROOT / p).read_bytes()).hexdigest()}
         for p in paths if (ROOT / p).is_file()]
revision = 'sha256:' + hashlib.sha256(''.join(
    item['path'] + '\0' + item['sha256'] + '\n' for item in files).encode()).hexdigest()
result = {'source_revision': revision, 'algorithm': 'sha256(sorted(path + NUL + file_sha256 + LF))', 'files': files}
if len(sys.argv) > 1:
    label = sys.argv[1]
    (HERE / (label + '-source.json')).write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
    if label in ('initial-start', 'initial-end'):
        event = label.split('-')[1]
        captured = subprocess.check_output([sys.executable,
            str(ROOT / '.codex/skills/audit-generation-metrics/scripts/capture_timestamp.py'),
            '--uc-id', 'UC-012', '--run-id', 'RUN-UC012-002', '--phase', 'initial_generation',
            '--event', event, '--source-revision', revision], text=True)
        (HERE / (label + '.json')).write_text(captured, encoding='utf-8')
        result['timestamp'] = json.loads(captured)
print(json.dumps({k: v for k, v in result.items() if k != 'files'}))
