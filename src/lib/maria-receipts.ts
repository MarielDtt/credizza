export type ReceiptMessage={from:string;text:string};
export type ReceiptState={delivered:Record<string,string>;seen:Record<string,string>};
export type ReceiptConversation={messages?:ReceiptMessage[];taken?:boolean;gestionMessages?:string[];gestionSourceHash?:string;clientReceipts?:ReceiptState};
export type ReceiptPayload={kind:'receipts';id:string;delivered:string[];seen:string[]};
function hash(text:string){let n=2166136261;for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619);return (n>>>0).toString(16);}
export function messageReceiptId(m:ReceiptMessage,index:number){return `${index}:${m.from}:${hash(m.text)}`;}
export function gestionReceiptId(text:string,source=''){return `g:${source.slice(0,16)}:${hash(text)}`;}
export function outboundReceiptIds(c:ReceiptConversation){return [...(c.messages??[]).flatMap((m:ReceiptMessage,i:number)=>m.from==='visitor'?[]:[messageReceiptId(m,i)]),...(!c.taken?(c.gestionMessages??[]).map((t:string)=>gestionReceiptId(t,c.gestionSourceHash??'')):[])];}
export function validReceiptPayload(data:unknown):data is ReceiptPayload{
 if(!data||typeof data!=='object')return false;
 const value=data as Partial<ReceiptPayload>;
 return value.kind==='receipts'&&typeof value.id==='string'&&/^[a-f0-9-]{36}$/.test(value.id)&&[value.delivered,value.seen].every(items=>Array.isArray(items)&&items.length<=600&&items.every(v=>typeof v==='string'&&v.length<120));
}
export function mergeReceipts(c:ReceiptConversation,data:ReceiptPayload,now:string){
 const allowed=new Set(outboundReceiptIds(c)),previous=c.clientReceipts??{delivered:{},seen:{}},delivered={...previous.delivered},seen={...previous.seen};
 for(const id of data.delivered)if(allowed.has(id)&&!delivered[id])delivered[id]=now;
 for(const id of data.seen)if(allowed.has(id)){if(!delivered[id])delivered[id]=now;if(!seen[id])seen[id]=now;}
 const trim=(items:Record<string,string>)=>Object.fromEntries(Object.entries(items).filter(([id])=>allowed.has(id)).slice(-600));
 return {delivered:trim(delivered),seen:trim(seen)};
}
