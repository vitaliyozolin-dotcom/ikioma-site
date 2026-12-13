import {readFile, writeFile} from "node:fs/promises";
import {join} from "node:path";
import {PDFDocument,rgb} from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";

export async function exportKelosi(output) {
  const d=JSON.parse(await readFile(new URL("../components/kelosi.json",import.meta.url),"utf8"));
  const doc=await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle("Келози · Смета строительства под ключ");
  doc.setAuthor("ИКИОМА");
  const font=await doc.embedFont(await readFile(join(output,"vela/fonts/noto-sans-report.ttf")),{subset:true});
  const p=doc.addPage([595,842]);
  const ink=rgb(.13,.22,.18), muted=rgb(.27,.32,.3), clay=rgb(.63,.25,.13),paper=rgb(.97,.96,.93);
  const write=(text,x,y,size,color=ink)=>p.drawText(text,{x,y,size,font,color});
  const money=n=>new Intl.NumberFormat("ru-RU").format(n).replaceAll("\u00a0"," ")+" ₽";
  const right=(text,y,size,c)=>write(text,551-font.widthOfTextAtSize(text,size),y,size,c);
  p.drawRectangle({x:0,y:690,width:595,height:152,color:ink});
  write("ИКИОМА   /   КЕЛОЗИ",44,796,12,paper);
  right(d.date,796,11,paper);
  write("Смета строительства под ключ",44,747,28,paper);
  write("Дом 8 × 12 м   /   Крытая терраса 3 × 8 м   /   Без земельного участка",44,714,11,paper);
  let y=655;
  for(const [name,area] of [["Дом по габаритам",d.house],["Терраса",d.terrace]]) {
    write(name,44,y,12);
    write(area+" м² × "+money(d.rate)+"/м²",226,y,11,muted);
    right(money(area*d.rate),y,13,ink);
    y-=29;
  }
  p.drawRectangle({x:32,y:559,width:531,height:48,color:paper});
  write("Итого с террасой  /  "+(d.house+d.terrace)+" м²",44,577,14);
  right(money((d.house+d.terrace)*d.rate),575,21,clay);
  write("Что входит в стоимость",44,519,18);
  y=487;
  function paragraph(text){
    let line="";
    for (const word of text.split(" ")) {
      if(font.widthOfTextAtSize(line+" "+word,10.5)>506){write(line,44,y,10.5,muted);y-=15;line="";}
      line+=(line?" ":"")+word;
    }
    write(line,44,y,10.5,muted);y-=15;
  }
  for(const [name,desc] of d.scope){write(name,44,y,12,clay);y-=18;paragraph(desc);y-=13;}
  y-=8;paragraph(d.note);
  if(y<55) throw new Error("Kelosi PDF overflow");
  p.drawLine({start:{x:44,y:58},end:{x:551,y:58},thickness:0.6,color:ink});
  write("ikioma.ru/objects/",44,34,11);right("+7 (966) 844-90-00",34,11,ink);
  await writeFile(join(output,"journal/kelosi.pdf"),await doc.save());
}
