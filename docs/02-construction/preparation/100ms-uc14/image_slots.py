"""Resolve raster slots from exact JSX node IDs, without filename/visual guesses."""
import re,json,hashlib
TOKEN=re.compile(r'<(/?)([A-Za-z][A-Za-z0-9.]*)(?:[^>\"\']|\"[^\"]*\"|\'[^\']*\')*>')
def slots(code):
 urls=dict(re.findall(r'const\s+(\w+)\s*=\s*[\"\'](https://www\.figma\.com/api/mcp/asset/[^\"\']+)[\"\']',code))
 stack=[];out=[]
 for match in TOKEN.finditer(code):
  tag=match.group(0);closing=match.group(1);kind=match.group(2)
  if closing:
   if stack:stack.pop()
   continue
  node=re.search(r'data-node-id=[\"\']([^\"\']+)',tag)
  node_id=node[1] if node else next((v for _,v in reversed(stack) if v),None)
  if kind=='img':
   src=re.search(r'src=\{(\w+)\}',tag)
   if src and src[1] in urls and not urls[src[1]].endswith('.svg') and node_id:
    url=urls[src[1]];out.append({'variable':src[1],'node_id':node_id,'source_url_sha256':hashlib.sha256(url.encode()).hexdigest()})
  if not tag.endswith('/>') and kind not in ['img','input','br','hr']:stack.append((kind,node[1] if node else None))
 return out
