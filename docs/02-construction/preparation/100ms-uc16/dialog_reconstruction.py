import re,shutil,pathlib
D=pathlib.Path('resource/figma-design-dataset/2026-10-29-100ms-uc08-001/nodes');F=pathlib.Path('finalsource/fe');out=F/'src/components/recording';assets=F/'public/recording-assets';assets.mkdir(exist_ok=True)
def subtree(s,anchor):
 a=s.index(anchor);a=s.rfind('<div',0,a);stack=[]
 for t in re.finditer(r'</?div\b[^>]*>',s[a:]):
  if t[0].startswith('</'):stack.pop()
  elif not t[0].endswith('/>'):stack.append(t.start())
  if not stack:return s[a:a+t.end()]
 raise ValueError('unbalanced')
def convert(code):
 tokens=list(re.finditer(r'</?div\b[^>]*>',code));stack=[];replacements=[]
 for t in tokens:
  if t[0].startswith('</'):
   opening=stack.pop()
   if 'data-name="Button"' in opening[0] or 'data-name="Outline/Cross"' in opening[0]:
    text=code[opening.end():t.start()];cancel='Cancel' in text or 'Outline/Cross' in opening[0];handler='onCancel' if cancel else 'onConfirm'
    replacements.extend([(opening.start(),opening.end(),opening[0].replace('<div','<button',1)[:-1]+' type="button" disabled={busy} onClick={'+handler+'} aria-label={'+("'Cancel recording control'" if cancel else "action==='START'?'Confirm start recording':'Confirm stop recording'")+'}>'),(t.start(),t.end(),'</button>')])
  elif not t[0].endswith('/>'):stack.append(t)
 for a,b,v in sorted(replacements,reverse=True):code=code[:a]+v+code[b:]
 code=code.replace('Are you sure you want to stop recording? You can’t undo this action.',"{action==='START'?'Choose this session tab or window to capture its actual media.':'Are you sure you want to stop recording? You can’t undo this action.'}")
 code=re.sub(r'(?<=>)\s*Stop Recording\s*(?=<)',"{action==='START'?'Start Recording':'Stop Recording'}",code)
 code=re.sub(r'(?<=>)\s*Stop\s*(?=<)',"{busy?'Please wait…':action==='START'?'Start':'Stop'}",code)
 return code
components=[]
for name,nid,anchor in [('DesktopRecordingDialog','6007-57979','data-node-id="6007:57984"'),('MobileRecordingDialog','6012-53847','data-node-id="6012:53855"')]:
 p=D/nid;s=(p/'design-context.md').read_text();code=convert(subtree(s,anchor));constants=[]
 for var,path in re.findall(r'const (\w+) = "([^"]+)";',s):
  if re.search(r'\b'+var+r'\b',code):
   src=(p/path).resolve();shutil.copy2(src,assets/src.name);constants.append(f'const {var}="/recording-assets/{src.name}";')
 code=re.sub(r'var\(--([^,)]+)',lambda m:'var(--'+re.sub(r'[^A-Za-z0-9-]','-',m[1].replace('\\','')),code)
 code=code.replace('right-[24px]','right-[24px]').replace('top-[80px]','top-[80px]')
 # The mobile panel's captured absolute y is made relative to the viewport bottom.
 if name.startswith('Mobile'):code=re.sub(r'top-\[[^]]+\]', 'bottom-0',code,count=1)
 components.append('\n'.join(constants)+f'\nexport function {name}({{action,busy,onCancel,onConfirm}}:DialogProps){{return ('+code+');}\n')
(out/'RecordingDialog.tsx').write_text("interface DialogProps {action:'START'|'STOP';busy:boolean;onCancel:()=>void;onConfirm:()=>void}\n"+'\n'.join(components))
