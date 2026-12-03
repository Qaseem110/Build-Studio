// Binary image assets are represented as data URLs in the encrypted browser project.
export const imageMime=path=>({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif'}[String(path).split('.').pop().toLowerCase()]||'');
export const isImagePath=path=>!!imageMime(path);
export function imageData(path,value){const mime=imageMime(path);return !!mime&&typeof value==='string'&&value.startsWith('data:'+mime+';base64,')&&/^[A-Za-z0-9+/]+={0,2}$/.test(value.slice(value.indexOf(',')+1))&&value.slice(value.indexOf(',')+1).length%4===0;}
export const fromBase64=(path,b64)=>'data:'+imageMime(path)+';base64,'+b64.replace(/\s/g,'');
export const assetBase64=value=>value.slice(value.indexOf(',')+1);
export function sourceOnly(files){return Object.fromEntries(Object.entries(files||{}).filter(([p])=>!isImagePath(p)));}
export function assetNames(files){return Object.keys(files||{}).filter(p=>imageData(p,files[p]));}
