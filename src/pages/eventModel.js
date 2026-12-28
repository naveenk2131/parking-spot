export const sample=[180,90,65,50,15,30,60,400,750,1,1,1];
export function valid(x){
 return Number.isInteger(x)&&x>=0&&x<=10000;
}
export function plan(values){
 const [cars,main,office,school,buffer,rate,walk0,walk1,walk2,...open]=values;
 if(values.length!==12||!values.every(valid)||open.some(x=>x>1)||buffer>office) return null;
 const lots=[main,office-buffer,school].map((capacity,i)=>({
   i,capacity:open[i]?capacity:0,meters:[walk0,walk1,walk2][i]
 }));
 let left=cars;
 for(const lot of [...lots].sort((a,b)=>a.meters-b.meters||a.i-b.i)){
   lot.count=Math.min(left,lot.capacity);
   left-=lot.count;
 }
 return {lots,left,served:cars-left,recovered:Math.max(0,cars-left-(open[0]?main:0)),gross:(lots[1].count+lots[2].count)*rate};
}
