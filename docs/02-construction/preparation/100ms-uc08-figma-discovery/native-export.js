
function sha256(bytes) {
 const K=[],H=[];for(let n=2;K.length<64;n++){let prime=true;for(let j=2;j*j<=n;j++)if(n%j===0){prime=false;break;}if(prime){if(H.length<8)H.push((Math.sqrt(n)%1*4294967296)|0);K.push((Math.cbrt(n)%1*4294967296)|0);}}
 const a=Array.from(bytes),len=a.length;a.push(128);while(a.length%64!==56)a.push(0);const high=Math.floor(len/536870912),low=(len*8)>>>0;for(let j=3;j>=0;j--)a.push((high>>>(j*8))&255);for(let j=3;j>=0;j--)a.push((low>>>(j*8))&255);
 const ro=(v,n)=>(v>>>n)|(v<<(32-n));for(let off=0;off<a.length;off+=64){const w=[];for(let j=0;j<16;j++)w[j]=(a[off+4*j]<<24)|(a[off+4*j+1]<<16)|(a[off+4*j+2]<<8)|a[off+4*j+3];for(let j=16;j<64;j++){const x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(ro(x,7)^ro(x,18)^(x>>>3))+w[j-7]+(ro(y,17)^ro(y,19)^(y>>>10)))|0;}let [a0,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){const t1=(h+(ro(e,6)^ro(e,11)^ro(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0,t2=((ro(a0,2)^ro(a0,13)^ro(a0,22))+((a0&b)^(a0&c)^(b&c)))|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a0;a0=(t1+t2)|0;}[a0,b,c,d,e,f,g,h].forEach((v,j)=>H[j]=(H[j]+v)|0);}
 return H.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('');
}
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function decode64(s){let bits=0,value=0,out=[];for(const c of s){const k=alphabet.indexOf(c);if(k<0)continue;value=(value<<6)|k;bits+=6;if(bits>=8){bits-=8;out.push((value>>>bits)&255);}}return out;}
function encode64(a){let out='';for(let i=0;i<a.length;i+=3){const v=(a[i]<<16)|((a[i+1]||0)<<8)|(a[i+2]||0);out+=alphabet[(v>>>18)&63]+alphabet[(v>>>12)&63]+(i+1<a.length?alphabet[(v>>>6)&63]:'=')+(i+2<a.length?alphabet[v&63]:'=');}return out;}
function utf8(s){const out=[];for(const c of s){const n=c.codePointAt(0);if(n<128)out.push(n);else if(n<2048)out.push(192|(n>>>6),128|(n&63));else if(n<65536)out.push(224|(n>>>12),128|((n>>>6)&63),128|(n&63));else out.push(240|(n>>>18),128|((n>>>12)&63),128|((n>>>6)&63),128|(n&63));}return out;}
function lzw(bytes){const dictionary=new Map();for(let j=0;j<256;j++)dictionary.set(String.fromCharCode(j),j);let word='',next=256,out=[];for(const byte of bytes){const c=String.fromCharCode(byte),wc=word+c;if(dictionary.has(wc))word=wc;else{out.push(dictionary.get(word));if(next<65535)dictionary.set(wc,next++);word=c;}}if(word)out.push(dictionary.get(word));const wire=[];for(const n of out)wire.push(n&255,n>>>8);return encode64(wire);}

function deflate(bytes) {
 const out=[];let buffer=0,count=0;function bits(v,n){buffer|=v<<count;count+=n;while(count>=8){out.push(buffer&255);buffer>>>=8;count-=8;}}
 function rev(v,n){let r=0;for(let i=0;i<n;i++){r=(r<<1)|(v&1);v>>>=1;}return r;}
 function literal(c){if(c<=143)bits(rev(48+c,8),8);else if(c<=255)bits(rev(400+c-144,9),9);else if(c<=279)bits(rev(c-256,7),7);else bits(rev(192+c-280,8),8);}
 const lb=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],le=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],db=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],de=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 bits(3,3);const heads=new Map(),previous=new Int32Array(bytes.length);previous.fill(-1);
 function add(i){if(i+2>=bytes.length)return;const k=(bytes[i]<<16)|(bytes[i+1]<<8)|bytes[i+2];previous[i]=heads.has(k)?heads.get(k):-1;heads.set(k,i);}
 let i=0;while(i<bytes.length){let length=0,distance=0;if(i+2<bytes.length){const k=(bytes[i]<<16)|(bytes[i+1]<<8)|bytes[i+2];let p=heads.has(k)?heads.get(k):-1,tries=0;while(p>=0&&i-p<=32768&&tries++<64){let l=0;const end=Math.min(258,bytes.length-i);while(l<end&&bytes[p+l]===bytes[i+l])l++;if(l>length){length=l;distance=i-p;if(l===end)break;}p=previous[p];}}
 if(length>=3){let lcode=0;while(lcode<28&&length>=lb[lcode+1])lcode++;literal(257+lcode);bits(length-lb[lcode],le[lcode]);let dc=0;while(dc<29&&distance>=db[dc+1])dc++;bits(rev(dc,5),5);bits(distance-db[dc],de[dc]);for(let j=0;j<length;j++)add(i+j);i+=length;}else{literal(bytes[i]);add(i);i++;}}
 literal(256);if(count)out.push(buffer&255);return encode64(out);
}

const page=await figma.getNodeByIdAsync(PAGE_ID);await figma.setCurrentPageAsync(page);const parts=[];
for(const nid of NODE_IDS){const node=await figma.getNodeByIdAsync(nid);const original=await node.exportAsync({format:'SVG_STRING'});const refs=new Map();const svg=original.replace(/data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\r\n]+)/g,(_,mime,b64)=>{const bytes=decode64(b64);const digest=sha256(bytes);refs.set(digest,{sha256:digest,mime_type:mime});return '__FIGMA_IMAGE_SHA256_'+digest+'__';});const bytes=utf8(svg);const encoded=deflate(bytes);parts.push({nodeId:nid,originalLength:original.length,wire_encoding:'deflate-raw-base64',compact_sha256:sha256(bytes),encoded_svg:encoded.slice(CHUNK_OFFSET,CHUNK_OFFSET+38000),encoded_length:encoded.length,chunk_offset:CHUNK_OFFSET,image_refs:Array.from(refs.values())});}
return {parts,mutatedNodeIds:[]};

