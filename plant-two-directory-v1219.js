// One-time cleanup of the Plant 2 directory only. Retain role metadata for recovery.
(()=>{
 'use strict';
 const division='Production Division',plant='โรง 2',key=division+'::'+plant,flag='plantTwoCleanup20261214';
 function clean(m,people,map){
  const names=m?.sectionMap?.[key];
  if(!m?.castingPlant2Dec2026||m[flag]||!Array.isArray(names)||!people.length)return false;
  const active=new Set();
  for(const e of people){
   if(!e||e.id==null)continue;
   const org=map[e.id]||{};
   if((org.division||e.organizationDivision||division)!==division)continue;
   if((org.plant||e.organizationPlant||m.plants[0])!==plant)continue;
   if(e.section)active.add(e.section);
   if(e.sortingGroup)active.add(e.sortingGroup);
  }
  if(!active.size)return false;
  const occupied=n=>[...active].some(a=>window.PPMSOrganizationScope.sameSection(a,n));
  const empty=names.filter(n=>!occupied(n));
  m.sectionMap[key]=[...new Set([...names.filter(occupied),...[...active].filter(a=>empty.some(n=>window.PPMSOrganizationScope.sectionGroupKey(n)===window.PPMSOrganizationScope.sectionGroupKey(a)))])];
  m.removedSections||={};
  m.removedSections[key]=[...new Set([...(m.removedSections[key]||[]),...empty])].filter(n=>!occupied(n));
  m[flag]={count:empty.length,when:Date.now()};
  m._updatedAt=Math.max(Date.now(),Number(m._updatedAt||0)+1);
  return true;
 }
 async function run(){
  const db=window.firebase.database(),ref=db.ref('settings/organizationMaster');
  const master=(await ref.once('value')).val();
  if(master?.[flag])return true;
  if(!master?.castingPlant2Dec2026)return false;
  const [employees,org,deleted]=await Promise.all(['ppms/employees','employeeOrganization','ppms/deletedEmployeeIds'].map(path=>db.ref(path).once('value')));
  if(!employees.exists()||!org.exists())return false;
  const gone=new Set(Object.values(deleted.val()||{}).map(String));
  const people=Object.values(employees.val()).filter(e=>e&&!gone.has(String(e.id))&&e.employmentStatus!=='resigned');
  const local=JSON.parse(localStorage.getItem('ppms_v3_employees')||'[]');
  if(Array.isArray(local))people.push(...local.filter(e=>e&&!gone.has(String(e.id))&&e.employmentStatus!=='resigned'));
  const map=org.val();
  const result=await ref.transaction(current=>{
   if(!current||current._updatedAt!==master._updatedAt)return;
   if(clean(current,people,map))return current;
  },undefined,false);
  if(result.committed)window.PPMSOrganizationManager.applyMaster(result.snapshot.val());
  return result.committed;
 }
 let busy=false,attempts=0;
 const timer=setInterval(async()=>{
  if(busy||sessionStorage.getItem('ppms_admin')!=='1'||!window.PPMSAccess?.canEdit()||!window.PPMSOrganizationManager?.applyMaster||window.PPMSOrganizationManager.pendingSections().length)return;
  busy=true;
  try{
   if(Object.keys(JSON.parse(localStorage.getItem('ppms_v3_pending_employee_saves')||'{}')).length)return;
   if(await run()||++attempts>=12)clearInterval(timer);
  }catch(error){console.warn('Plant 2 directory',error);if(++attempts>=12)clearInterval(timer)}
  finally{busy=false}
 },5000);
})();