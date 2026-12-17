/* Canonical Matrix skill keys connect training, lesson content and assessed skills. */
(()=>{'use strict';
 const normalize=v=>String(v||'').toLowerCase().replace(/[^a-z0-9ก-๙]+/g,' ').trim();
 const definitions={
 'Safety':['ความปลอดภัย','safety|ppe|ความปลอดภัย|ฉุกเฉิน|emergency|loto','ตรวจจุดอันตราย การ์ด PPE และวิธีหยุด/แจ้งเหตุประจำพื้นที่ก่อนเริ่มงาน'],
 'Machine Operation':['เครื่องจักร การปฏิบัติงาน','machine operation|wi|sop|pre.start|ปฏิบัติงาน|เดินเครื่อง|ตั้งเครื่อง','ตรวจเครื่อง Material และ WI Revision ล่าสุด ปฏิบัติตามลำดับและหยุดแจ้งเมื่อผิดปกติ'],
 'Die Setup':['แม่พิมพ์ การตั้ง','die setup|die|แม่พิมพ์|ตั้งเครื่อง','Leader หรือช่างที่ได้รับมอบอำนาจตรวจและตั้งแม่พิมพ์ตามมาตรฐาน ยืนยันค่าพารามิเตอร์และชิ้นแรกกับ QC/QA และผู้จัดการตามขั้นตอน'],
 'First Piece Inspection':['ชิ้นแรก การตรวจสอบ','first.piece|ชิ้นแรก','ตรวจชิ้นแรกตาม Drawing และ Q-Point บันทึกผลและรออนุมัติก่อนผลิตต่อ'],
 'Quality Check':['คุณภาพ ตรวจสอบ','quality|q.point|defect|sample|ng|คุณภาพ|ตรวจสอบ|เกณฑ์','ตรวจงานตาม Q-Point เปรียบเทียบ Sample OK/NG ตามความถี่ แยกกัก ติดป้ายและแจ้งเมื่อพบงานเสีย'],
 'OEE Record':['OEE รายการที่','oee|record|บันทึก','บันทึก Output OK/NG เวลาเดินเครื่อง Downtime และเหตุหยุดให้ตรงข้อมูลจริง ตรวจยอดก่อนส่ง'],
 '5S':['5S','5s|5ส|สะสาง|สะดวก|สะอาด','แยกสิ่งของ จัดตำแหน่ง ทำความสะอาด ตรวจมาตรฐานและรักษาวินัยประจำพื้นที่'],
 'Welding Operation':['การปฏิบัติงานเชื่อม','welding operation|wi|sop|weld|เชื่อม','ตรวจ WI ลำดับและจำนวนจุดเชื่อม สภาพ Electrode และเงื่อนไขที่อนุมัติ บันทึกและแจ้งความผิดปกติ'],
 'Jig Setup':['การตั้งจิ๊ก','jig|จิ๊ก','ตรวจรหัส Jig ตำแหน่งและการยึดจับตาม WI โดยผู้ได้รับมอบหมาย ยืนยันชิ้นแรกก่อนผลิต'],
 'Parameter Check':['ตรวจพารามิเตอร์','parameter|current|pressure|พารามิเตอร์','ตรวจ Current Time Pressure หรือค่ามาตรฐานประจำงาน เฉพาะ Leader/ช่างที่ได้รับมอบอำนาจปรับค่า บันทึกการเปลี่ยนและให้ QC/QA กับผู้จัดการยืนยันตามขั้นตอน'],
 'Visual Inspection':['การตรวจด้วยสายตา','visual|q.point|ตรวจจุด|ตรวจผิว|ตรวจด้วยสายตา','ตรวจทุกตำแหน่งตาม Q-Point เปรียบเทียบ Sample OK/NG ภายใต้แสงและลำดับการตรวจที่กำหนด'],
 'Poka-Yoke':['ป้องกันความผิดพลาด','poka|error.proof|sensor|เซนเซอร์','ทดสอบ Master OK/NG ตาม WI ยืนยันระบบป้องกันความผิดพลาดและห้ามข้ามระบบ'],
 'Measurement':['การวัด','measurement|drawing|tolerance|dimension|เครื่องมือวัด|มิติ','อ่าน Drawing และ Tolerance เลือกเครื่องมือที่สอบเทียบแล้ว ตรวจ Zero วัดและบันทึกตามเกณฑ์'],
 'Defect Criteria':['เกณฑ์งานเสีย','defect|sample|ng|เกณฑ์|งานเสีย','เทียบ Sample OK/NG กับเกณฑ์อนุมัติ ตัดสินแต่ละตำแหน่ง แยกกักและแจ้งเมื่อไม่แน่ใจ'],
 'Traceability':['สอบย้อนกลับ','traceability|lot|label|สอบย้อน|ปะปน','ตรวจ Part No. Lot Label และสถานะงานให้เชื่อมโยงประวัติได้ ป้องกันการปะปน'],
 'Packing':['บรรจุ','packing|บรรจุ','ตรวจชนิดภาชนะ จำนวน ทิศทางและ Label ตาม WI ป้องกันเสียหายและรุ่นปะปน'],
 'Program Selection':['เลือกโปรแกรม','program|โปรแกรม','เลือกโปรแกรมให้ตรง Part No. และ Revision ตรวจยืนยันก่อนเริ่มงานและห้ามแก้โดยไม่มีอำนาจ'],
 'Tool Offset':['ค่าออฟเซ็ต','offset|zero|ออฟเซ็ต','ตรวจ Tool Offset และ Zero ตามมาตรฐาน เฉพาะผู้ได้รับมอบหมายปรับค่าและตรวจยืนยันหลังปรับ'],
 'Tool Setup':['ตั้งเครื่องมือ','tool|tap|ตั้งเครื่อง','ตรวจชนิด Tool/Jig อายุใช้งานและค่าตั้งให้ตรง Part ยืนยันความพร้อมและชิ้นแรก'],
 'Thread Inspection':['ตรวจเกลียว','thread|go|เกลียว','ใช้ Go/No-Go Gauge ที่ถูกต้อง ตรวจสภาพและสอบเทียบ ตรวจเกลียวตาม WI บันทึกและแยกงาน NG'],
 'Angle Inspection':['ตรวจมุม','angle|มุม','ตรวจมุมและทิศทางตาม Drawing ด้วยเครื่องมือที่กำหนด บันทึกและจัดการค่าเกินเกณฑ์']
 };
 Object.assign(definitions,{
 'Quality System':['ระบบคุณภาพ','quality.system|pfmea|control.plan|iatf','ใช้ข้อกำหนดและเอกสารระบบคุณภาพ Revision ล่าสุด ตรวจความสอดคล้อง PFD/PFMEA/Control Plan และเก็บหลักฐาน'],
 'Process Improvement':['ปรับปรุงกระบวนการ','improvement|cycle.time|loss|ปรับปรุง','วิเคราะห์ Cycle Time Defect และ Loss กำหนดวิธีปรับปรุง ทดลองและติดตามผลเทียบเป้าหมาย'],
 'Drawing / Specification':['แบบและข้อกำหนด','drawing|specification|แบบ|ข้อกำหนด','อ่าน Dimension Tolerance Material Special Characteristic และ Revision เทียบมาตรฐานกระบวนการ'],
 'Problem Solving':['แก้ปัญหา','root.cause|problem|5.why|fishbone|สาเหตุ','แยกอาการกับสาเหตุด้วยหลักฐาน วิเคราะห์ 5 Why/Fishbone กำหนดการแก้และตรวจประสิทธิผล'],
 'Training & Coaching':['ฝึกและสอนงาน','training|coaching|ojt|ฝึก|สอน','กำหนด Skill Gap สาธิต Critical Step ให้ผู้เรียนฝึก ประเมินและบันทึกหลักฐานติดตามผล'],
 'Project Management':['บริหารโครงการ','project|โครงการ','กำหนดเป้าหมาย ผู้รับผิดชอบ แผนเวลา ความเสี่ยงและเกณฑ์ส่งมอบ ติดตามและบันทึกผล'],
 'Document Control':['ควบคุมเอกสาร','document|revision|เอกสาร','ตรวจ Revision แจกจ่ายฉบับอนุมัติ เรียกคืนฉบับเก่าและจัดเก็บบันทึกให้สอบย้อนกลับได้'],
 'Production Planning':['วางแผนผลิต','planning|capacity|order|แผน.*ผลิต','อ่าน Order ตรวจ Capacity Material และลำดับผลิต ติดตาม Plan/Actual และปรับแผนตามอำนาจ'],
 'Material Control':['ควบคุมวัตถุดิบ','material|fifo|lot|วัตถุดิบ','ตรวจ Part No. Lot จำนวนและ FIFO ป้องกัน Material Shortage และการปะปน บันทึกรับจ่าย'],
 'ERP / Record':['บันทึก ERP','erp|record|บันทึก','บันทึกรับจ่าย ผลผลิต NG และเวลาในระบบให้ตรงเอกสารจริง ตรวจยอดและแก้ตามขั้นตอน'],
 'Communication':['การสื่อสาร','communication|สื่อสาร|ประสาน','ส่งต่องาน สถานะ Lot และความผิดปกติให้ผู้รับผิดชอบครบถ้วน ยืนยันความเข้าใจและบันทึกติดตาม'],
 'Preventive Maintenance':['บำรุงรักษาป้องกัน','preventive|pm|บำรุง','ตรวจตามจุด ความถี่และเกณฑ์ PM ควบคุมพลังงานโดยผู้ได้รับมอบหมาย บันทึกผลและส่งมอบหลังตรวจ'],
 'Breakdown Repair':['ซ่อมเครื่องขัดข้อง','breakdown|repair|ซ่อม','รับแจ้ง วิเคราะห์อาการ ควบคุมพลังงาน ซ่อมโดยผู้ได้รับมอบหมาย ทดสอบและบันทึกส่งมอบเครื่อง'],
 'Electrical':['ระบบไฟฟ้า','electrical|sensor|plc|ไฟฟ้า','อ่านวงจร ตรวจ Sensor Motor Relay และ PLC ด้วยวิธีที่อนุมัติ เฉพาะผู้มีหน้าที่และผ่านการฝึก'],
 'Mechanical':['ระบบกลไก','mechanical|bearing|belt|gear|กลไก','ตรวจ Bearing Belt Gear Lubrication Alignment และความแน่นตามมาตรฐาน ควบคุมพลังงานก่อนซ่อม'],
 'Spare Part Control':['ควบคุมอะไหล่','spare|อะไหล่','ระบุ Critical Spare รหัสและ Revision ตรวจ Min-Max อายุใช้งานและประวัติเบิกคืนให้สอบย้อนกลับได้'],
 'Die Maintenance':['บำรุงแม่พิมพ์','die.maintenance|แม่พิมพ์|pm','ตรวจ Punch Die Guide และ Lubrication ตามแผน บันทึก Stroke และยืนยันชิ้นงานหลังบำรุงรักษา'],
 'Grinding':['เจียร','grinding|เจียร','ตรวจเครื่อง หินเจียรและการ์ด เลือกวิธีตามมาตรฐานโดยผู้ได้รับมอบหมาย ตรวจมิติและสภาพหลังเจียร'],
 'Tool Assembly':['ประกอบเครื่องมือ','assembly|ประกอบ','ตรวจรหัส Drawing และทิศทางประกอบ ขันตามค่าที่กำหนด ตรวจยืนยันและบันทึกก่อนใช้งาน'],
 'Drawing Reading':['อ่านแบบ','drawing|clearance|แบบ','อ่าน Drawing Revision Dimension Tolerance และ Clearance ให้ตรงมาตรฐาน ยืนยันก่อนประกอบหรือซ่อม'],
 'Troubleshooting':['วิเคราะห์ขัดข้อง','troubleshooting|breakdown|defect|สาเหตุ','วิเคราะห์อาการและ Defect ที่สัมพันธ์กับแม่พิมพ์ แยกสาเหตุ ทดลองแก้โดยผู้มีหน้าที่และยืนยันผล']
 });
 function skills(section,machineType=''){
  const catalog=window.PPMSSkillCatalog;
  if(!machineType){const rows=catalog?.sectionTopics?.(section);if(rows?.length)return rows.map(r=>r.id)}
  const lookup=machineType?catalog?.forMachineType:catalog?.forSection;
  const topics=typeof lookup==='function'?lookup.call(catalog,machineType||section):null;
  return Array.isArray(topics)?[...topics]:[];
 }
 function label(section,key,type=''){return type?key:window.PPMSSkillCatalog?.sectionLabel?.(section,key)||key}
 function resolve(section,item,plan,machineType=''){
  const type=machineType||plan?.machineType||'',list=skills(section,type);
  const linked=plan?.skillLinks?.[normalize(item.title)];if(linked!=null)return list.includes(linked)?linked:'';
  const byName=list.find(k=>normalize(label(section,k,type))===normalize(item.title));if(byName)return byName;
  const title=normalize(item.title),exact=list.find(k=>normalize(k)===title||normalize(definitions[k]?.[0])===title);if(exact)return exact;
  const preferred=[[/first.piece|ชิ้นแรก/,'First Piece Inspection'],[/parameter|พารามิเตอร์/,'Parameter Check'],[/die|แม่พิมพ์|ตั้งเครื่อง/,'Die Setup'],[/wi|sop/,'Machine Operation'],[/q.point|quality|ng.control|sample/,'Quality Check']].find(([pattern,key])=>pattern.test(item.title.toLowerCase())&&list.includes(key));
  if(preferred)return preferred[1];
  const matches=list.filter(k=>definitions[k]&&new RegExp(definitions[k][1],'i').test(item.title));
  return matches.length===1?matches[0]:'';
 }
 const sortingDetails={
  'อ่าน Drawing และ Q-Point งาน Auto Parts':'ยืนยัน Part No. และ Revision แล้วระบุจุดควบคุมจาก Drawing และ Q-Point ของชิ้นงาน',
  'เทียบตัวอย่าง OK / NG ตามเกณฑ์ลูกค้า':'เทียบตำแหน่งและขนาดของตำหนิกับ Limit Sample ที่อนุมัติ เมื่อเกณฑ์ไม่ชัดเจนให้แยกกักและแจ้ง Leader',
  'ตรวจรอยขีด รอยบุบ ครีบ รอยแตก และสนิม':'หมุนชิ้นงานตามลำดับตรวจจนเห็นทั้งผิว ขอบ รู และมุม ใช้แสงตาม WI แล้วเทียบตำหนิกับตัวอย่าง',
  'ตรวจมิติด้วยเกจตาม WI':'ตรวจสถานะสอบเทียบและยืนยันรหัสเกจที่ระบุใน WI ใช้ตำแหน่งวัดและเกณฑ์ตาม Drawing',
  'คัดแยก NG และสอบย้อนกลับ Lot':'แยก NG จากชิ้นงานผ่านทันที เก็บรหัส Part, Lot และจำนวนที่คัดพบไว้กับป้ายสถานะ',
  'บรรจุและติดฉลากป้องกันชิ้นงานปะปน':'ยืนยันชนิดภาชนะ ตัวกั้น ทิศทาง จำนวน และฉลากตาม Packing Standard ของ Part',
  'การป้องกัน ESD และการจับชิ้นงาน':'ตรวจสถานะพื้นที่ป้องกัน ESD และอุปกรณ์กราวด์ตาม WI ก่อนจับชิ้นงาน จับบริเวณที่มาตรฐานกำหนด',
  'ตรวจขั้ว ทิศทาง และรหัสชิ้นส่วน':'อ้างอิงสัญลักษณ์ขั้วและทิศทางจาก Drawing และตัวอย่างอนุมัติ ยืนยันรหัสก่อนเริ่มคัด',
  'ตรวจขา Connector งอ ขาด หรือเสียหาย':'ตรวจแนวและจำนวนขาตามตำแหน่งที่ระบุโดยไม่ใช้แรงดัดหรือกด เทียบตัวอย่างที่อนุมัติ',
  'ตรวจรอยบัดกรีและสิ่งปนเปื้อนตามเกณฑ์':'ตรวจสะพานบัดกรี รอยบัดกรีผิดปกติ และสิ่งแปลกปลอมโดยเทียบภาพเกณฑ์ที่อนุมัติ',
  'ตรวจด้วยกล้องหรือแสงตาม WI':'ยืนยันกำลังขยาย แสง มุม และตำแหน่งตรวจตาม WI แล้วตรวจทุกจุดตามลำดับ',
  'แยกงาน NG และใช้บรรจุภัณฑ์กันไฟฟ้าสถิตตาม WI':'ระบุสถานะ Part No. และ Lot แล้วแยกชิ้นงานตาม WI ใช้บรรจุภัณฑ์ป้องกัน ESD ตามมาตรฐานของ Part'
 };
 function detail(skill){return sortingDetails[skill]||definitions[skill]?.[2]||'ทบทวนมาตรฐาน '+skill+' ของ Section ตรวจ Revision ฝึกตาม WI กับผู้สอน ตรวจยืนยันผล บันทึกและแจ้งความผิดปกติตามขั้นตอน'}
 function defaults(section,plan,machineType=''){
  const list=[...new Map(skills(section,machineType).map(skill=>[normalize(skill),skill])).values()];
  const themes={Q1:'พื้นฐานและการปฏิบัติตามมาตรฐาน',Q2:'ฝึกปฏิบัติและตรวจยืนยันก่อนผลิต',Q3:'ควบคุมคุณภาพและสอบย้อนกลับ',Q4:'ทบทวนประจำปีและประเมินความสามารถ'};
  const sectionSets={
   'Stamping Section':{
    Q1:[['ความปลอดภัยและจุดอันตรายงานปั๊ม','Safety'],['PPE และการใช้ Two-Hand Switch','Safety'],['ตรวจ Guard และ Interlock ก่อนเริ่มงาน','Machine Operation'],['มาตรฐาน WI และ Q-Point งานปั๊ม','Quality Check'],['5S และการจัดเก็บแม่พิมพ์/Material','5S'],['หยุดและแจ้งเมื่อเครื่องหรือชิ้นงานผิดปกติ','Machine Operation']],
    Q2:[['การตรวจ Die และตำแหน่งติดตั้ง','Die Setup'],['การตรวจ Feeder และการป้อน Material','Machine Operation'],['ตรวจ Shut Height และ Stroke ตาม WI','Die Setup'],['ตรวจ First Piece ตาม Drawing/Q-Point','First Piece Inspection'],['การอนุมัติชิ้นแรกก่อนผลิตต่อ','First Piece Inspection'],['การบันทึกผลเริ่มงานและ OEE','OEE Record']],
    Q3:[['การตรวจ Burr, Crack, Dent และรอยกด','Quality Check'],['การวัด Dimension ตาม Drawing','Measurement'],['การตรวจระหว่างผลิตตามความถี่','Quality Check'],['การแยกกักงาน NG ตั้งแต่ Last Good Check','Quality Check'],['การบันทึก Lot, Output และ NG','OEE Record'],['การสอบย้อนกลับ Material ถึงชิ้นงาน','Traceability']],
    Q4:[['ทบทวน Safety และ WI ฉบับล่าสุด','Safety'],['ทบทวน Defect งานปั๊มจากปัญหาจริง','Quality Check'],['การดูแลแม่พิมพ์และสัญญาณการสึก','Die Setup'],['การตอบสนองเมื่อเครื่องหยุดหรือค่าเกิน','Machine Operation'],['การวิเคราะห์สาเหตุและป้องกันงานเสียซ้ำ','Quality Check'],['ประเมิน Skill Matrix และแผน OJT ปีถัดไป','Machine Operation']]
   },
   'Welding Section':{
    Q1:[['ความปลอดภัยไฟฟ้า สะเก็ดไฟ และควันเชื่อม','Safety'],['PPE และการป้องกันแสงเชื่อม','Safety'],['ตรวจ Emergency Stop และอุปกรณ์ป้องกัน','Safety'],['มาตรฐาน WI และจำนวนจุดเชื่อม','Welding Operation'],['การจัดพื้นที่และ 5S จุดเชื่อม','5S'],['การหยุดและแจ้งเหตุผิดปกติของงานเชื่อม','Welding Operation']],
    Q2:[['การตรวจ Jig และตำแหน่งจับยึด','Jig Setup'],['การตรวจ Welding Parameter ตาม WI','Parameter Check'],['การตรวจ Electrode ก่อนเริ่มงาน','Welding Operation'],['ลำดับการเชื่อมและการป้องกันข้ามจุด','Welding Operation'],['การตรวจชิ้นแรกและการอนุมัติ','Quality Check'],['การบันทึกผลตรวจและ Parameter','Parameter Check']],
    Q3:[['การตรวจ Visual ตาม Q-Point','Visual Inspection'],['การตัดสิน Sample OK/NG งานเชื่อม','Visual Inspection'],['การตรวจ Weld Strength ตามวิธีที่กำหนด','Quality Check'],['การควบคุม Spatter, Burn และ Missing Weld','Quality Check'],['การแยกกัก NG และระบุ Lot','Quality Check'],['การทดสอบ Poka-Yoke และระบบป้องกันข้ามขั้นตอน','Poka-Yoke']],
    Q4:[['ทบทวน Safety และมาตรฐานงานเชื่อม','Safety'],['ทบทวน Defect และ Complaint งานเชื่อม','Quality Check'],['การดูแล Electrode และกำหนดเปลี่ยน','Welding Operation'],['ทบทวน Parameter และการควบคุมการเปลี่ยนค่า','Parameter Check'],['การวิเคราะห์สาเหตุและป้องกันการเกิดซ้ำ','Quality Check'],['ประเมิน Skill Matrix และแผน OJT ปีถัดไป','Welding Operation']]
   }
  };
  const machineSets={
   stamping_single:{
    Q1:['ความปลอดภัยเครื่อง Single Press','ระบุชนิดและรหัส Single Die','การวาง Material ก่อนปั๊ม','ตรวจ Guard และ Interlock เครื่อง Single','ตรวจความพร้อมก่อนเริ่มงาน Single'],
    Q2:['ตั้งและจัดแนว Single Die','ตรวจ Shut Height และ Stroke งาน Single','ตั้งระยะป้อน Material งาน Single','ตรวจ First Piece งาน Single ตาม Drawing','อนุมัติชิ้นแรกและบันทึก Setup Single'],
    Q3:['ตรวจ Burr และ Crack ของงาน Single','วัด Dimension จุดสำคัญงาน Single','ควบคุมรอย Dent และรอยกดงาน Single','แยกกัก Lot เมื่อพบ Defect งาน Single','บันทึก Output และ NG ของเครื่อง Single'],
    Q4:['ตรวจการสึกของ Single Die','ตอบสนอง Die ติดหรือชิ้นงานค้าง','ยืนยันคุณภาพหลังเปลี่ยน Single Die','วิเคราะห์ปัญหาซ้ำของงาน Single','ประเมินความสามารถผู้ปฏิบัติงาน Single']
   },
   stamping_progressive:{
    Q1:['ความปลอดภัยเครื่อง Progressive Press','ระบุ Progressive Die และ Part Direction','ตรวจ Coil และการร้อย Material','ตรวจ Guard และ Die Protection','ตรวจ Scrap Chute ก่อนเริ่มงาน Progressive'],
    Q2:['ตั้ง Progressive Die และตำแหน่งอ้างอิง','ตรวจ Feed Pitch และระยะป้อน Coil','ตรวจลำดับ Station และ Pilot','ตรวจ First Piece ทุกจุดงาน Progressive','อนุมัติชิ้นแรกและบันทึก Setup Progressive'],
    Q3:['ตรวจ Burr/Crack แยกตาม Station','ตรวจครีบและเศษ Scrap ค้างใน Die','วัด Dimension จุดควบคุม Progressive','ควบคุม NG ตั้งแต่ Last Good Check','บันทึก Output, Scrap และ Downtime'],
    Q4:['ตรวจ Die Protection และ Sensor ระหว่างผลิต','ตอบสนองเมื่อ Feed ผิด Pitch หรือ Scrap ติด','ตรวจสภาพ Punch/Die ตามรอบ','วิเคราะห์ Defect ตาม Station และป้องกันซ้ำ','ประเมิน Skill Matrix งาน Progressive']
   },
   welding_co2:{
    Q1:['ความปลอดภัย CO₂ Welding และควันเชื่อม','ติดตั้ง Wire และตรวจการป้อนลวด','ตรวจ Gas Cylinder, Regulator และสายแก๊ส','ตรวจ Torch, Nozzle และ Tip ก่อนเริ่มงาน','ตรวจฉนวน สายเชื่อม และ Emergency Stop'],
    Q2:['ตรวจ Current, Voltage และ Wire Speed','ตั้งระยะ Torch และมุมเดินแนวเชื่อม','ฝึกควบคุมความเร็วและ Weld Bead','ตรวจ Jig และตำแหน่งชิ้นงาน CO₂','ยืนยันชิ้นแรกและบันทึก Parameter CO₂'],
    Q3:['ตรวจ Weld Bead ต่อเนื่องและขนาดแนวเชื่อม','ตัดสิน Porosity, Undercut และ Spatter','ตรวจ Missing Weld และตำแหน่งเชื่อม','ทดสอบคุณภาพแนวเชื่อมตามมาตรฐาน','แยกกักงาน NG และสอบย้อนกลับ Lot CO₂'],
    Q4:['ตรวจอายุ Wire และสภาพวัสดุสิ้นเปลือง','ดูแล Torch, Liner, Tip และ Nozzle','ตอบสนองเมื่อ Gas/Arc/Feed ผิดปกติ','ทบทวน Defect และแก้ปัญหางาน CO₂','ประเมิน Skill Matrix และ OJT งาน CO₂']
   },
   welding_spot:{
    Q1:['ความปลอดภัย Spot Welding และจุดหนีบ','ตรวจ Electrode Cap และสภาพหัวเชื่อม','ตรวจสายไฟ น้ำหล่อเย็น และ Emergency Stop','ตรวจ Jig และตำแหน่งจับยึดก่อนเริ่มงาน','ตั้งพื้นที่และ 5S จุด Spot Welding'],
    Q2:['ตรวจแนวศูนย์ Electrode และระยะกด','ตรวจ Current, Time และ Pressure ตาม WI','ตั้งตำแหน่งชิ้นงานและลำดับเชื่อม Spot','ตรวจแรงกดและสภาพผิว Electrode','ยืนยันชิ้นแรกและบันทึก Parameter Spot'],
    Q3:['ตรวจรอยเชื่อมและตำแหน่ง Nugget','ฝึก Weld Strength Test ตามมาตรฐาน','ตัดสิน Weak Weld, Burn และ Missing Weld','ตรวจสภาพผิวหลัง Spot Welding','แยกกัก NG และระบุเครื่อง/กะ/Lot'],
    Q4:['แต่งและเปลี่ยน Electrode ตามเกณฑ์','ทบทวนความถี่ตรวจ Electrode ตาม WI','ตอบสนองเมื่อ Weld Strength ไม่ผ่าน','วิเคราะห์ Defect ซ้ำและยืนยันผลแก้ไข','ประเมิน Skill Matrix และ OJT Spot Welding']
   },
   welding_projection:{
    Q1:['ความปลอดภัย Projection Welding และจุดหนีบ','ตรวจ Projection บนชิ้นงานก่อนเชื่อม','ตรวจ Electrode Alignment และผิวสัมผัส','ตรวจ Jig และอุปกรณ์จับยึด Projection','ตรวจ Emergency Stop และระบบหล่อเย็น'],
    Q2:['ตรวจ Current, Time และ Pressure งาน Projection','ตั้งตำแหน่ง Workpiece และ Projection','ตรวจแรงกดและหน้าสัมผัส Electrode','ควบคุมลำดับ Projection Weld ตาม WI','ยืนยันชิ้นแรกและบันทึก Parameter'],
    Q3:['ตรวจรอยยุบและสภาพ Projection หลังเชื่อม','ทดสอบ Projection Weld ตามเกณฑ์','ตัดสิน Weak Weld, Burn และ Missing Projection','ตรวจความแข็งแรงและตำแหน่งรอยเชื่อม','แยกกัก NG พร้อมระบุ Lot และจุดเชื่อม'],
    Q4:['ตรวจสภาพ Electrode และหน้าสัมผัส Projection','ทบทวนมาตรฐานเปลี่ยน/แต่ง Electrode','ตอบสนองเมื่อ Projection ไม่หลอมติด','วิเคราะห์ Defect ซ้ำและตรวจประสิทธิผล','ประเมิน Skill Matrix งาน Projection']
   }
  };
  const custom=machineType?machineSets[machineType]:sectionSets[section];
  if((machineType||window.PPMSSkillCatalog?.sectionTopics?.(section)?.length)&&list.length){
   return Object.fromEntries(Object.entries(plan).map(([q,value])=>{
    // Keep each catalog topic attached to its own assessment column.
    const offset=(Number(q.slice(1))-1)*Math.ceil(list.length/4);
    const count=Math.min(list.length,Math.max(6,Math.ceil(list.length/4)));
    const topics=Array.from({length:count},(_,index)=>list[(offset+index)%list.length]);
    const titles=topics.map(k=>label(section,k,machineType));
    const entries=titles.map(title=>[title,detail(title)]);
    const exercises=machineType?custom?.[q]||[]:[];
    const training=entries.map(([skill,description],index)=>skill+' — '+themes[q]+': '+description+(exercises[index]?' · กิจกรรมทบทวน: '+exercises[index]:'')).join('\n');
    return [q,{...value,machineType,training,exam:titles.join('\n'),skillLinks:Object.fromEntries(topics.map((skill,i)=>[normalize(titles[i]),skill]))}];
   }));
  }
  if(custom&&list.length){
   const skillFor=(title,index)=>{
    const text=title.toLowerCase();
    const keys=[['safety|ppe|emergency|ความปลอดภัย|ฉุกเฉิน','Safety'],['die|แม่พิมพ์|ตั้ง|feed|coil|pitch|station|scrap|stroke|alignment','Die Setup'],['first piece|ชิ้นแรก|อนุมัติ','First Piece Inspection'],['parameter|current|voltage|pressure|wire speed|พารามิเตอร์','Parameter Check'],['jig|จับยึด|ตำแหน่ง workpiece','Jig Setup'],['visual|bead|weld|เชื่อม|electrode|electrode|projection|porosity|spatter|burn|missing|defect|งานเสีย|รอยเชื่อม','Visual Inspection'],['measurement|dimension|วัด|มิติ','Measurement'],['lot|บันทึก|output|downtime|สอบย้อน','Traceability'],['5s|พื้นที่|จัดเก็บ','5S'],['abnormal|ตอบสนอง|หยุด|ผิดปกติ|ปัญหา','Machine Operation']];
    const matched=keys.find(([pattern])=>new RegExp(pattern,'i').test(text));
    const alias=matched?.[1];
    return list.find(skill=>normalize(skill)===normalize(alias))||list[index%list.length];
   };
   return Object.fromEntries(Object.entries(plan).map(([q,value])=>{
    const entries=custom[q]||[],titles=entries.map(entry=>Array.isArray(entry)?entry[0]:entry);
    const topicSkills=entries.map((entry,index)=>Array.isArray(entry)?(list.find(skill=>normalize(skill)===normalize(entry[1]))||list[index%list.length]):skillFor(entry,index));
    const training=titles.map((title,index)=>title+' — '+themes[q]+': '+detail(topicSkills[index])).join('\n');
    const skillLinks=Object.fromEntries(titles.map((title,index)=>[normalize(title),topicSkills[index]]));
    return [q,{...value,training,exam:titles.join('\n'),skillLinks}];
  }));
  }
  return Object.fromEntries(Object.entries(plan).map(([q,value])=>{
   const lines=String(value.training||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean).slice(0,6);
   const training=lines.join('\n');
   const exam=lines.map(line=>line.split(/\s+—\s+/)[0]).join('\n');
   return [q,{...value,training,exam}];
  }));
 }
 function assessed(section,questions,answers,machineType=''){
  const list=skills(section,machineType),out=Object.create(null);questions.forEach((q,i)=>{const key=list.includes(q.skillKey)?q.skillKey:resolve(section,{title:q.skill},null,machineType);if(!key)return;const row=out[key]||={correct:0,total:0};row.total++;if(Number(answers['q'+(i+1)])===Number(q.correct))row.correct++});
  for(const row of Object.values(out))row.score=Math.round(row.correct/row.total*100);return out;
 }
 function badge(section,item,plan){const key=resolve(section,item,plan,plan?.machineType||'');return '<small class="training-skill-link">'+(key?'Skill Matrix: '+window.PPMSTrainingPlanService.esc(label(section,key,plan?.machineType)):'หัวข้อเสริม — ยังไม่เชื่อม Skill Matrix')+'</small>'}
 window.PPMSSkillTraining={skills,label,resolve,detail,defaults,assessed,badge,normalize};
})();
