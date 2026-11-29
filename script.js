const N=["اللغة العربية","الرياضيات","اللغة الفرنسية","اللغة الإنجليزية","العلوم الطبيعية","العلوم الفيزيائية","التاريخ والجغرافيا","التربية الإسلامية","التربية المدنية","التربية البدنية","الإعلام الآلي","التربية التشكيلية","التربية الموسيقية","اللغة الأمازيغية"];const OPT=[10,11,12,13];
const C={1:[2,2,1,1,1,1,2,1,1,1,1,1,1,1],2:[2,3,2,3,2,2,2,1,1,1,1,1,1,1],3:[3,3,2,3,2,2,2,1,1,1,1,1,1,1],4:[5,4,3,3,2,1,3,1,1,1,1,1,1,1]};
const BN=[["اللغة العربية",5],["الرياضيات",4],["اللغة الفرنسية",3],["اللغة الإنجليزية",3],["التاريخ والجغرافيا",3],["العلوم الطبيعية",2],["العلوم الفيزيائية",1],["التربية الإسلامية",1],["التربية المدنية",1],["التربية البدنية",1]];
const BB=["التربية التشكيلية","التربية الموسيقية"];
const $=id=>document.getElementById(id);
const v=e=>{const x=e.value.trim();if(x==="")return null;const n=parseFloat(x);if(isNaN(n))return null;return Math.min(20,Math.max(0,n))};
const f=n=>n.toFixed(2);
const inp="<td><input type='number' step='0.25' min='0' max='20' inputmode='decimal'></td>";
function verdict(el,n){el.textContent=n>=10?"ناجح ✓":"أقل من المعدل";el.className="s "+(n>=10?"ok":"no")}
function buildT(){
 let h="<tr><th>المادة</th><th>المعامل</th><th>الفرض</th><th>فرض 2 (اختياري)</th><th>التقويم</th><th>الاختبار</th><th>معدل المادة</th></tr>";
 N.forEach((s,i)=>{const o=OPT.includes(i);h+="<tr"+(o?" data-off='1' class='off'":"")+"><td>"+s+(o?" <button class='tg' type='button'>غير مدرجة</button>":"")+"</td><td><input class='c' type='number' min='0' max='10' value='"+C[1][i]+"'></td>"+inp+inp+inp+inp+"<td class='m'>--</td></tr>"});
 h+="<tr class='sum'><td>المجموع</td><td id='tcs'>0</td><td colspan='4'></td><td id='tps'>0.00</td></tr>";$("tt").innerHTML=h;$("tt").addEventListener("input",calcT);
 $("tt").addEventListener("click",e=>{const b=e.target;if(!b.classList.contains("tg"))return;const r=b.closest("tr"),off=r.dataset.off==="1";r.dataset.off=off?"0":"1";r.classList.toggle("off",!off);b.textContent=off?"مدرجة":"غير مدرجة";calcT()});
}
function setLv(){const c=C[$("lv").value];$("tt").querySelectorAll("tr").forEach((r,i)=>{if(i&&c[i-1]!==undefined)r.querySelector(".c").value=c[i-1]});calcT()}
function buildB(){
 let h="<tr><th>المادة</th><th>المعامل</th><th>علامة الامتحان</th></tr>";
 BN.forEach(s=>{h+="<tr><td>"+s[0]+"</td><td><input class='c' type='number' min='0' max='10' value='"+s[1]+"'></td>"+inp+"</tr>"});
 BB.forEach(s=>{h+="<tr class='bn'><td>"+s+" (نقاط إضافية)</td><td>—</td>"+inp+"</tr>"});
 $("bt").innerHTML=h;$("bt").addEventListener("input",calcB);
}
function clr(id){$(id).querySelectorAll("input:not(.c)").forEach(i=>i.value="");id==="tt"?calcT():calcB()}
function calcT(){
 let sw=0,sc=0,miss=0;
 $("tt").querySelectorAll("tr").forEach((r,i)=>{if(!i)return;
  if(r.classList.contains("sum"))return;if(r.dataset.off==="1"){r.lastElementChild.textContent="--";return}
  const q=r.querySelectorAll("input"),c=parseFloat(q[0].value)||0;
  const f1=v(q[1]),f2=v(q[2]),tq=v(q[3]),ex=v(q[4]),cell=r.lastElementChild;
  if(f1!==null&&tq!==null&&ex!==null){
   const fr=f2!==null?(f1+f2)/2:f1,m=((fr+tq)/2+ex*2)/3;
   cell.textContent=f(m);sw+=c;sc+=m*c;
  }else{cell.textContent="--";if(c>0)miss++}
 });
 $("tcs").textContent=sw;$("tps").textContent=f(sc);
 if(sw&&!miss){const n=sc/sw;$("tr").textContent=f(n);verdict($("ts"),n)}else{$("tr").textContent="--";$("ts").className="s";$("ts").textContent=sw?"أكمل علامات باقي المواد ("+miss+" متبقية)":""}
}
function calcY(){
 const a=["y1","y2","y3"].map(i=>v($(i))).filter(x=>x!==null);
 if(a.length){const n=a.reduce((p,q)=>p+q,0)/a.length;$("yr").textContent=f(n);verdict($("ys"),n)}else{$("yr").textContent="--";$("ys").textContent=""}
}
function calcB(){
 let sw=0,sc=0,miss=0,bonus=0;
 $("bt").querySelectorAll("tr").forEach((r,i)=>{if(!i)return;
  const q=r.querySelectorAll("input"),x=v(q[q.length-1]);
  if(r.classList.contains("bn")){if(x!==null&&x>10)bonus+=x-10;return}
  const c=parseFloat(q[0].value)||0;
  if(x===null)miss++;else{sw+=c;sc+=x*c}
  if(x!==null){}
 });
 $("bsum").textContent=sw?"المجموع: "+f(sc+bonus)+" نقطة ÷ "+sw+" معامل":"";
 const rs=$("br");rs.textContent="";rs.className="";
 if(miss||!sw){$("bf").textContent="--";$("bs").textContent=miss&&sw?"أدخل علامات جميع المواد":"";$("bs").className="s";return}
 const n=(sc+bonus)/sw;$("bf").textContent=f(n);verdict($("bs"),n);
 if(n<10){const a=v($("ba"));
  if(a!==null){const r2=(n+a)/2;rs.textContent="معدل الإنقاذ: "+f(r2)+(r2>=10?" ← ينتقل ✓":" ← يعيد السنة");rs.className="m "+(r2>=10?"ok":"no")}
  else rs.textContent="أدخل المعدل السنوي لحساب معدل الإنقاذ"}
}
buildT();buildB();
$("lv").addEventListener("change",setLv);
["y1","y2","y3"].forEach(i=>$(i).addEventListener("input",calcY));
$("ba").addEventListener("input",calcB);
$("tabs").addEventListener("click",e=>{const t=e.target.dataset.t;if(!t)return;
 document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b===e.target));
 ["t","y","b"].forEach(s=>$(s).hidden=s!==t)});
