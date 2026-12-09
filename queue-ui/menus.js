
const $=id=>document.getElementById(id);
const art=name=>'./queue-ui/art/customer-'+name+'.png.svg';
function el(tag,text,cls){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(cls)node.className=cls;
  return node;
}
function ornament(name,cls){
  const img=el('img',null,cls);
  img.src=art(name);
  img.alt='';
  return img;
}
function button(label,callback,cls){
  const node=el('button',label,cls);
  node.type='button';
  node.onclick=callback;
  return node;
}
function tile(icon,label,callback,note){
  const node=button('',callback,'tile');
  const caption=el('span',label);
  caption.append(el('small',note));
  node.append(ornament('tile-'+icon,'ico'),caption);
  return node;
}
function navLink(label,target){
  const node=el('a',label);
  node.href=target;
  return node;
}
function openDialog(title){
  $('editorTitle').textContent=title;
  $('editFields').replaceChildren();
  $('editor').showModal();
}
const examples = ["Comma Hair","Wolf Cut","Two Block","Buzz Cut","Skin Fade","Mullet"];
const prices = [["เด็กเล็ก – ป.6",100],["มัธยมต้น",120],["มัธยมปลาย",140],["ผู้ใหญ่ รองทรงสั้น",140],["ผู้ใหญ่ ซอยบนยาว",150],["ทรงแฟชั่น",150]];
const map = "https://maps.app.goo.gl/AhBhsaReW9onMKoq5";

const phone='tel:0982819677';

function showGallery(){
  openDialog('เลือกทรงผม');
  const grid=el('div',null,'hair-gallery');
  const caption=el('p','ภาพตัวอย่างสำหรับเลือกทรงผม','shop-note');
  for(const [index,label] of examples.entries()){
    const photo=el('img');
    photo.src='./queue-ui/art/haircut-'+(index+1)+'.jpg.svg';
    photo.alt=label;
    const larger=navLink('',photo.src);
    larger.target='_blank';
    larger.rel='noopener';
    larger.setAttribute('aria-label','ดูภาพขนาดใหญ่ '+label);
    larger.append(photo);
    const figure=el('figure');
    figure.append(larger,el('figcaption',label));
    grid.append(figure);
  }
  $('editFields').append(caption,grid);
}

function showPrices(){
  openDialog('ราคาและบริการ');
  const list=el('dl',null,'shop-prices');
  for(const [service,price] of prices)list.append(el('dt',service),el('dd',price+' บาท'));
  $('editFields').append(list,el('p','ราคาตัดผมไม่รวมสระ','shop-note'));
}

function showAnnouncements(){
  openDialog('ประกาศร้าน');
  $('editFields').append(
    el('p','เปิด 10:00–21:00 น.','shop-note'),
    el('p','รับคิวสุดท้าย 20:30 น.'),
    el('p','หยุดทุกวันจันทร์'),
    el('p','รับบัตรคิวที่หน้าร้าน')
  );
}

function externalLink(label,url){
  const link=navLink(label,url);
  link.target='_blank';
  link.rel='noopener';
  return link;
}

function externalCard(icon,label,note,url,newTab=true){
  const link=newTab?externalLink('',url):navLink('',url);
  link.className='tile';
  const caption=el('span',label);
  caption.append(el('small',note));
  link.append(ornament('tile-'+icon,'ico'),caption);
  return link;
}
function addNav(node,icon){
  node.prepend(ornament(icon,'nav-icon'));
  $('nav').append(node);
}

$('tools').append(
  tile(1,'เลือกทรงผม',showGallery,'ดูรูปตัวอย่าง'),
  tile(2,'ราคา & บริการ',showPrices,'ดูราคาตัดผม'),
  externalCard(3,'บัตรสะสมแต้ม','เปิดบัตร LINE OA ของร้าน','https://u.lin.ee/YjmhVll'),
  tile(4,'ประกาศร้าน',showAnnouncements,'เวลาเปิดร้านและวันหยุด'),
  externalCard(5,'แผนที่ร้าน','ตลาดบิ๊กฟูด หลังแม็คโครอ้อมน้อย',map),
  externalCard(6,'ติดต่อร้าน','โทร 098-281-9677',phone,false)
);
addNav(navLink('หน้าแรก','#home'),'nav-1');
addNav(navLink('ดูคิว','#queueSection'),'nav-2');
addNav(button('ทรงผม',showGallery,'shop-nav'),'nav-3');
addNav(button('ราคา',showPrices,'shop-nav'),'nav-4');
addNav(button('ประกาศร้าน',showAnnouncements,'shop-nav'),'tile-4');
addNav(externalLink('แผนที่',map),'nav-5');
addNav(navLink('ติดต่อ',phone),'nav-6');

for (const [position,id] of [[0,'styles'],[1,'prices'],[5,'contact']]) $('tools').children[position].id=id;
