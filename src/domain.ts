export type Role = 'Professor' | 'Inspetor' | 'Administrador'
export type Status = 'Pendente' | 'Confirmada' | 'Em preparação' | 'Separada' | 'Entregue' | 'Finalizada' | 'Cancelada' | 'Indisponível' | 'Atendimento parcial'
export type Material = {id:string; name:string; category:string; unit:string; type:string; stock:number; active:boolean}
export type Room = {id:string; name:string; notebooks:number; afternoon:boolean}
export type ClassGroup = {id:string; name:string; shift:string; room:string; active:boolean}
export type Item = {material:string; qty:number; confirmed?:number; returned?:number}
export type Request = {id:string; teacher:string; group:string; room:string; shift:string; date:string; first:number; last:number; start:string; end:string; status:Status; items:Item[]; note:string; staff?:string; created:string; delivered?:string; returnedAt?:string}
export const teacher = 'Carolina Almeida'
export const categories = ['Tecnologia','Papelaria','Papéis','Artes','Outros']
export const kinds = ['Consumível','Reutilizável','Equipamento','Durável']
export const materials:Material[] = [
  ['Notebook',0,'un',2,0],['Calculadora',0,'un',2,24],['Caneta',1,'un',0,100],['Lápis',1,'un',0,100],['Borracha',1,'un',0,45],['Apontador',1,'un',1,30],['Tesoura',1,'un',1,30],['Papel sulfite',2,'un',0,500],['Cartolina',2,'un',0,60],['Papel kraft',2,'m',0,40],['Papel crepom',2,'un',0,38],['Tinta',3,'L',0,12],['Pincel',3,'un',3,35],['Cola',3,'un',0,50],['Barbante',4,'m',0,100],['Fita adesiva',4,'un',0,34],['Post-it',4,'un',0,20],
].map(([name,category,unit,type,stock],i)=>({id:String(i),name:String(name),category:categories[Number(category)],unit:String(unit),type:kinds[Number(type)],stock:Number(stock),active:true}))
export const rooms:Room[] = ['Sala 21','Sala 24','Sala 26','Sala 31','Sala 34','Sala 36','Laboratório 47','Laboratório 49'].map((name,i)=>({id:String(i),name,notebooks:i<6?14:i===7?20:0,afternoon:[0,2,6,7].includes(i)}))
export const groups:ClassGroup[] = Array.from({length:8},(_,i)=>({id:String(i),name:i<6?`${Math.floor(i/2)+1}º ano ${i%2?'B':'A'}`:`${i-5}º ano C`,shift:i<6?'Manhã':'Tarde',room:String(i<6?i:i===6?0:2),active:true}))
export const schedule:Record<string,string[][]> = {
  'Manhã':[['07:30','08:20'],['08:20','09:10'],['09:10','10:00'],['10:15','11:05'],['11:05','11:55'],['11:55','12:45']],
  'Tarde':[['13:00','13:50'],['13:50','14:40'],['14:40','15:30'],['15:45','16:35'],['16:35','17:25'],['17:25','18:15']],
}
export const spDate = (date = new Date()) => new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(date)
export const addDays = (date:string, days:number) => {const d = new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)}
export const stamp = (date:string,time:string) => new Date(`${date}T${time}:00-03:00`).getTime()
export const isBusiness = (date:string, blocked:string[] = []) => ![0,6].includes(new Date(date+'T12:00:00Z').getUTCDay())&&!blocked.includes(date)
export function business(date:string, days:number, blocked:string[] = []) {while(days){date=addDays(date,Math.sign(days));if(isBusiness(date,blocked))days-=Math.sign(days)}return date}
export const formatDate = (date:string, full=false) => new Date(date+'T12:00:00Z').toLocaleDateString('pt-BR',{day:'2-digit',month:full?'long':'2-digit',...(full?{year:'numeric'}:{})})
export const timeLabel = (r:Request) => `${r.start} – ${r.end}`
export const activeRequest = (r:Request) => !['Cancelada','Finalizada','Indisponível'].includes(r.status)
export const consumable = (m:Material) => m.type==='Consumível'
export function available(m:Material, room:Room, target:Request, requests:Request[], now=Date.now()) {
  const capacity = m.id==='0'?room.notebooks:m.stock
  const start=stamp(target.date,target.start), end=stamp(target.date,target.end)
  let committed=0
  const windows:{start:number;end:number;qty:number}[]=[]
  for(const r of requests){
    if(r.id===target.id||!activeRequest(r)||(m.id==='0'&&r.room!==room.id))continue
    const item=r.items.find(i=>i.material===m.id)
    if(!item)continue
    const qty=item.confirmed??item.qty
    if(r.status==='Entregue'){
      if(!consumable(m)) windows.push({start:Date.parse(r.delivered??r.created),end:Infinity,qty:qty-(item.returned??0)})
      continue
    }
    if(consumable(m)){committed+=qty;continue}
    const noon=m.id==='0'&&r.date===target.date&&((r.shift==='Manhã'&&r.last===5&&target.shift==='Tarde'&&target.first===0)||(target.shift==='Manhã'&&target.last===5&&r.shift==='Tarde'&&r.first===0))
    if(noon){committed+=qty;continue}
    const rEnd=stamp(r.date,r.end)
    if(rEnd>now)windows.push({start:stamp(r.date,r.start),end:rEnd,qty})
  }
  const checkpoints=[start,...windows.map(w=>w.start).filter(t=>t>start&&t<end)]
  const peak=Math.max(...checkpoints.map(t=>windows.reduce((sum,w)=>sum+(w.start<=t&&w.end>t?w.qty:0),0)))
  return Math.max(0,Math.round((capacity-committed-peak)*1000)/1000)
}
export function seedRequests():Request[] {
  const first=business(spDate(),2)
  return ([
    [teacher,'0','0','Manhã',0,0,1,'Confirmada',[{material:'0',qty:12,confirmed:12}],'Atividade de pesquisa em grupo.'],
    ['Marcos Oliveira','3','3','Manhã',0,3,3,'Em preparação',[{material:'6',qty:8},{material:'8',qty:12}],''],
    ['Juliana Santos','6','2','Tarde',1,0,0,'Pendente',[{material:'11',qty:2},{material:'12',qty:10}],''],
    [teacher,'2','2','Manhã',2,1,2,'Pendente',[{material:'1',qty:18}],''],
    ['Ricardo Lima','5','7','Manhã',3,0,1,'Confirmada',[{material:'0',qty:18,confirmed:18}],''],
    [teacher,'0','0','Manhã',-2,0,0,'Entregue',[{material:'6',qty:10,confirmed:10,returned:8}],''],
  ] as [string,string,string,string,number,number,number,Status,Item[],string][]).map(([name,group,room,shift,offset,start,end,status,items,note],i)=>({
    id:`RE-${String(6-i).padStart(3,'0')}`,teacher:name,group,room,shift,date:business(first,offset),first:start,last:end,start:schedule[shift][start][0],end:schedule[shift][end][1],status,items,note,created:new Date(Date.now()-i*600000).toISOString(),...(status==='Entregue'?{delivered:new Date(stamp(business(first,offset),schedule[shift][start][0])).toISOString()}:{}),
  }))
}
