export function normalizeClientName(value:string){
 if(/^Consulta WEB-/i.test(value.trim()))return value.trim();
 return value.trim().toLocaleLowerCase('es-AR').replace(/(^|[\s'’-])([\p{L}])/gu,(_,separator:string,letter:string)=>separator+letter.toLocaleUpperCase('es-AR'));
}
export function excelActivity(value:string){
 value=value.replace(/Pensi(?:\uFFFD|\?|Ã³)n/gi,'Pensión');
 const key=value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(key==='pension graciable (40)')return 'Pensión Graciable (40)';
 if(key==='pension de madres (47)')return 'Pensión de Madres (47)';
 return key==='jubilado anses'?'Jubilado Anses':key==='pensionado anses'?'Pensionado Anses':key==='auh'?'AUH':value;
}
export function auhWithoutCreditHistory(activity:string,bcra:{simulated:boolean;name:string;entities:unknown[]}|null){
 return activity.trim().toUpperCase()==='AUH'&&bcra?.simulated===false&&!bcra.name.trim()&&Array.isArray(bcra.entities)&&bcra.entities.length===0;
}
