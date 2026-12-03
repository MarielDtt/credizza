const norm=(s:string)=>s.toLocaleLowerCase('es-AR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
export const GARRAHAN_PROCESS='Podemos evaluar tu consulta por Mutual Garrahan. Primero se valida tu identidad y después se consulta si hay una oferta disponible. Todavía no es un crédito aprobado. Si hay una oferta, te informaremos el monto, las cuotas y las condiciones antes de que decidas. Solo puede firmar el tomador del préstamo. Si aceptás la oferta confirmada, te enviaremos por este chat el enlace para la firma digital. Una vez firmada y finalizada la gestión, la acreditación se realiza únicamente en tu cuenta sueldo.';
export function nameWasConfirmed(messages:{from:string;text:string}[],name:string){
 const target=norm(name);if(!target)return false;
 for(let i=0;i<messages.length-1;i++){
  const q=messages[i],a=messages[i+1];
  if(!['maria','operator'].includes(q.from)||a.from!=='visitor')continue;
  if(!/correcto|confirm|tu nombre|usted es|vos sos/.test(norm(q.text)))continue;
  if(norm(q.text).includes(target)&&/^(?:si+|correcto|es correcto|si es correcto|asi es|soy yo)[ .!]*$/.test(norm(a.text)))return true;
 }
 return false;
}
export const questionIntents=['enviar_ahora','firma_titular','garrahan','precalificacion','por_que_dni','documentacion','alternativa_cbu','desconocida'] as const;
export function questionReply(intent:string){
 switch(intent){
  case 'enviar_ahora':return 'Sí, podés enviarlos ahora por este chat.';
  case 'firma_titular':return 'Solo puede firmar el tomador del préstamo. No puede firmar un familiar ni un apoderado en su lugar.';
  case 'garrahan':return GARRAHAN_PROCESS;
  case 'precalificacion':return 'Primero revisamos tus datos y las condiciones de las líneas disponibles. La precalificación no es una oferta ni una aprobación. Si hay una oferta confirmada, te informaremos sus condiciones antes de que decidas.';
  case 'por_que_dni':return 'Usamos el DNI para identificar tu consulta y realizar la precalificación. La consulta es gratuita y no requiere pagos adelantados.';
  case 'alternativa_cbu':return 'Se puede evaluar una alternativa por débito de la cuenta (CBU), aunque ya hayas solicitado un crédito por haberes. Depende de los requisitos de la línea y de la evaluación; todavía no es una oferta aprobada. Para revisarlo necesitamos el último recibo de haberes y los movimientos de cuenta donde figure la última acreditación.';
  case 'documentacion':return 'Los requisitos dependen de la línea que corresponda. Te indicaremos qué documentación presentar después de la precalificación, sin pedirte archivos que ya recibimos.';
  default:return '';
 }
}
