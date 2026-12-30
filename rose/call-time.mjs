// อ่านเวลาเรียกคิวล่าสุดจากข้อความแจ้งคิว
export const SEP='\nประกาศร้านเดิม: ';const MARK='แจ้งคิวหน้าร้าน | ';
export const isQueueNotice=raw=>Boolean(raw?.message?.startsWith(MARK));
export function lastCall(raw){
 if(!isQueueNotice(raw))return 0;const head=raw.message.split(SEP)[0],m=head.match(/\nเรียกล่าสุด: (\d\d:\d\d:\d\d)/),d=head.match(/(\d{4}-\d\d-\d\d)/);
 return m&&d?Date.parse(d[1]+'T'+m[1]+'+07:00')||0:0;
}
