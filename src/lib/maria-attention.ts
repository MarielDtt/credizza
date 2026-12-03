import {identityAlreadyConfirmed} from './maria-continuity';
import {serviceWindow} from './maria-hours';
import {classifyKnownActivity,identifyBank} from './maria-language';
const norm=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
export function openingMessage(date=new Date(),whatsapp=true,windowOverride?:ReturnType<typeof serviceWindow>){
 const w=windowOverride??serviceWindow(date),hello=`${w.greeting}, soy María, la asistente virtual de Credizza.`;
 return w.supervised?`${hello} ¿A qué te dedicás o qué beneficio cobrás? Podés indicarme también tu DNI y el banco donde cobrás.`:
 `${hello} Podés dejar tus datos ahora. Un operador retomará tu consulta ${w.next.replace(' en horario de atención','')}, a partir de las ${w.nextStart} hs. ${whatsapp?`¿Querés continuar ahora o preferís que te contactemos por WhatsApp ${w.next}?`:'Continuamos por este chat. ¿A qué te dedicás o qué beneficio cobrás?'}`;
}
export function sendNowIntent(text:string){
 const s=norm(text).replace(/[¿?¡!.,…]/g,'').replace(/\s+/g,' ');
 return /^(?:(?:si )?(?:te )?(?:los |las |lo |la )?(?:envio|mando|paso) (?:ahora|ya)|(?:ahora|ya) (?:te )?(?:los |las |lo |la )?(?:envio|mando|paso)(?: (?:los |las )?(?:datos|documentos|documentacion))?|(?:te )?(?:puedo |puede )?(?:enviar|mandar|pasar)(?:te)? (?:los datos |la documentacion |los documentos |todo )?(?:ahora|ya)|puedo (?:enviarlos|enviartelos|mandarlos|pasartelos) (?:ahora|ya))$/.test(s);
}
export function waitMessage(index=0){return ['Aguardá un momento, por favor.','Estamos revisando tu consulta. Te responderemos por este chat.','Un momento, por favor. Estamos trabajando en tu consulta.'][Math.abs(index)%3];}
function identityCuil(dni:string,sex:string){
 if(!/^\d{8}$/.test(dni)||!/^[FM]$/.test(sex))return '';
 const weights=[5,4,3,2,7,6,5,4,3,2];
 const digit=(base:string)=>(11-[...base].reduce((sum,n,i)=>sum+Number(n)*weights[i],0)%11)%11;
 let prefix=sex==='F'?'27':'20';if(digit(prefix+dni)===10)prefix='23';
 return prefix+dni+digit(prefix+dni);
}
export function resumeConversation(previous:string[],details:Record<string,string>,snapshot:{simulated:boolean;cuil:string;name:string;entities:{name:string;situation:number}[]}|null|undefined,phone=''){
 const canonical:Record<string,string>={'jubilado anses':'Jubilado ANSES','pensionado anses':'Pensionado ANSES','docente provincia bs as':'Docente de Provincia de Buenos Aires','jubilado ips bs as':'Jubilado IPS Buenos Aires'};
 const parsed=classifyKnownActivity(details.activity??''),activity=canonical[norm(details.activity??'')]||(parsed&&!['ACLARAR','OTROS','SIN_DATO','FUERA_DE_TEMA','SIN_EMPLEO'].includes(parsed.activity)?parsed.activity:previous[0]);
 if(!activity||activity==='OTROS')return null;
 const dni=(details.dni||previous[1]||'').replace(/\D/g,'').padStart(8,'0'),sex=(details.sex||previous[2]||'').toUpperCase();
 const name=details.name&&!/^Consulta WEB-/i.test(details.name)?details.name.trim():'';
 const bank=details.bank||previous[4]||parsed?.bank||'',mobile=details.phone||previous[5]||phone;
 const real=snapshot?.simulated===false&&String(snapshot.cuil??'')===identityCuil(dni,sex)?snapshot:null;
 const answers=[activity];
 if(/^\d{8}$/.test(dni)&&dni!=='00000000'){
  answers.push(dni);
  if(/^[FM]$/.test(sex)){
   answers.push(sex);
   if(name||!real?.name){answers.push(real?.name?'si':'no');if(bank){answers.push(bank);if(mobile)answers.push(mobile);}}
   else if(previous[1]===dni&&previous[2]===sex&&previous[3]==='si'){answers.push('si');if(bank){answers.push(bank);if(mobile)answers.push(mobile);}}
  }
 }
 return {answers,name,nameNeedsConfirmation:Boolean(name&&details.nameConfirmed!=='si'&&!identityAlreadyConfirmed(previous,dni,sex)&&details.deferNameConfirmation!=='si'),bank,phone:mobile,bcra:real,needsOperator:answers.length===6&&!real?.name,bcraUnavailable:!real,fetchRequired:answers.length>=3&&!real};
}
export function confirmedOperatorName(question:string,answer:string){
 if(!/^(?:si|correcto|es correcto|si es correcto)[.! ]*$/.test(norm(answer))||!/es correcto|tu nombre es|nombre completo/i.test(question))return '';
 const candidate=question.replace(/^\s*[¿?]?\s*(?:tu nombre(?: completo)? es\s*)?/i,'').split(/\n|[,¿?]|\bes correcto\b/i)[0].trim();
 return !classifyKnownActivity(candidate)&&!identifyBank(candidate)&&/^[\p{L}'’-]+(?:\s+[\p{L}'’-]+){1,5}$/u.test(candidate)&&!/(?:pension|banco|documento|beneficio|discapacidad)/i.test(candidate)?candidate:'';
}
