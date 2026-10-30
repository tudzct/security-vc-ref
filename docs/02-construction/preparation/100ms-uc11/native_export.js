// Read-only native SVG capture. Transfer exact bytes in bounded LZW chunks.
function sha256(bytes) {
  const k = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  let h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const n=bytes.length, padded=new Uint8Array(Math.ceil((n+9)/64)*64);padded.set(bytes);padded[n]=128;
  const bit=n*8;for(let j=0;j<8;j++)padded[padded.length-1-j]=Math.floor(bit/Math.pow(256,j))&255;
  const r=(x,n)=>(x>>>n)|(x<<(32-n));
  for(let offset=0;offset<padded.length;offset+=64){
    const w=new Int32Array(64);for(let i=0;i<16;i++){let p=offset+i*4;w[i]=(padded[p]<<24)|(padded[p+1]<<16)|(padded[p+2]<<8)|padded[p+3];}
    for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(r(a,7)^r(a,18)^(a>>>3))+w[i-7]+(r(b,17)^r(b,19)^(b>>>10)))|0;}
    let [a,b,c,d,e,f,g,z]=h;
    for(let i=0;i<64;i++){let t1=(z+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+k[i]+w[i])|0;let t2=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))|0;z=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;}
    [a,b,c,d,e,f,g,z].forEach((v,i)=>h[i]=(h[i]+v)|0);
  }
  return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
const nodeId='__NODE_ID__';const offset=__OFFSET__;
const node=await figma.getNodeByIdAsync(nodeId);
if(!node||!('exportAsync' in node))throw new Error('Missing verified export node');
const options={format:'SVG_STRING',svgOutlineText:false};
const original=await node.exportAsync(options);const refs=[];
const compact=original.replace(/data:([^;"\s]+);base64,([A-Za-z0-9+/=\r\n]+)/g,(_,mime,b64)=>{
  const hash=sha256(figma.base64Decode(b64.replace(/[\r\n]/g,'')));
  if(!refs.some(r=>r.sha256===hash))refs.push({sha256:hash,mime_type:mime});
  return '__FIGMA_IMAGE_SHA256_'+hash+'__';
});
const utf8=unescape(encodeURIComponent(compact));const bytes=Uint8Array.from(utf8,c=>c.charCodeAt(0));
const dictionary=new Map();for(let i=0;i<256;i++)dictionary.set(String.fromCharCode(i),i);
let word='',next=256;const codes=[];
for(const char of utf8){let combined=word+char;if(dictionary.has(combined)){word=combined;}else{codes.push(dictionary.get(word));if(next<65535)dictionary.set(combined,next++);word=char;}}
if(word)codes.push(dictionary.get(word));const wire=new Uint8Array(codes.length*2);codes.forEach((c,i)=>{wire[i*2]=c&255;wire[i*2+1]=c>>>8;});
const encoded=figma.base64Encode(wire);
return {parts:[{nodeId,export_options:options,originalLength:original.length,wire_encoding:'lzw16le-base64',compact_sha256:sha256(bytes),encoded_length:encoded.length,chunk_offset:offset,encoded_svg:encoded.slice(offset,offset+32000),image_refs:refs}],mutated_node_ids:[]};
