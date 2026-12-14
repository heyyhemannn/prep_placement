// Duolingo-style skill path: short lessons, instant feedback, worked explanations.
// Quant and reasoning questions are generated from a date seed so each day brings fresh numbers.

function skSeed(text){
  let h=1779033703^text.length;
  for(let i=0;i<text.length;i++){h=Math.imul(h^text.charCodeAt(i),3432918353);h=h<<13|h>>>19;}
  h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);
  return (h^h>>>16)>>>0;
}
export function skRandom(text){
  let a=skSeed(String(text));
  return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
}
const skInt=(r,lo,hi)=>lo+Math.floor(r()*(hi-lo+1));
const skPick=(r,list)=>list[Math.floor(r()*list.length)];
function skShuffle(r,list){
  const a=[...list];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
const skFmt=v=>Number.isInteger(v)?v.toLocaleString('en-IN'):String(Math.round(v*100)/100);
const skRs=v=>'₹'+skFmt(v);
const skPc=v=>skFmt(v)+'%';
const skGcd=(a,b)=>b?skGcd(b,a%b):Math.abs(a);
const skFrac=(n,d)=>{const g=skGcd(n,d);return d/g===1?String(n/g):(n/g)+'/'+(d/g);};
const skRatio=(a,b)=>{const g=skGcd(a,b);return (a/g)+' : '+(b/g);};
const skFact=n=>n<=1?1:n*skFact(n-1);
const skC=(n,k)=>skFact(n)/(skFact(k)*skFact(n-k));
const skDays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

// Text choices: the answer plus three distinct distractors, shuffled.
function skText(r,answer,wrongs,fill=[]){
  const seen=new Set([answer]);const pool=[];
  for(const w of [...wrongs,...skShuffle(r,fill)]){if(w!=null&&w!==''&&!seen.has(w)){seen.add(w);pool.push(w);}}
  return {choices:skShuffle(r,[answer,...pool.slice(0,3)]),answer};
}
// Numeric choices: common-mistake values first, then nearby values.
function skNum(r,answer,wrongs,fmt=skFmt){
  const seen=new Set([fmt(answer)]);const pool=[];
  const add=v=>{if(!Number.isFinite(v)||v<0)return;const s=fmt(v);if(!seen.has(s)){seen.add(s);pool.push(s);}};
  wrongs.forEach(add);
  const step=Math.max(1,Math.round(Math.abs(answer)*.1));
  for(let k=1;pool.length<3&&k<60;k++){add(answer+k*step);if(pool.length<3)add(answer-k*step);}
  return {choices:skShuffle(r,[fmt(answer),...pool.slice(0,3)]),answer:fmt(answer)};
}
function skQ(topic,prompt,picked,steps,tip,example){
  return {kind:'choice',topic,prompt,...picked,steps,tip,example};
}

/* ---------- Quantitative generators ---------- */
const quantGen={
  percent(r,lv){
    const p=skPick(r,lv===1?[10,20,25,50]:lv===2?[5,15,30,40,60,75]:[12.5,35,45,62.5,85]);
    const n=40*skInt(r,2,3+lv*5),a=n*p/100,tens=Math.floor(p/10),rest=p-tens*10;
    const p2=skPick(r,[15,35]),n2=20*skInt(r,3,12);
    return skQ('Percentages','What is '+p+'% of '+skFmt(n)+'?',skNum(r,a,[n*p/10,n*(100-p)/100,a+n/10]),
      ['“Percent” means “out of 100”, so '+p+'% is the fraction '+p+'/100.',
       p+'% of '+skFmt(n)+' = '+skFmt(n)+' × '+p+' ÷ 100.',
       '= '+skFmt(n*p)+' ÷ 100 = '+skFmt(a)+'.'],
      'Build percentages from 10%: 10% of '+skFmt(n)+' is '+skFmt(n/10)+'. '+p+'% = '+(tens?tens+' × 10%':'')+(tens&&rest?' + ':'')+(rest?rest+'%':'')+(tens&&rest?' = '+skFmt(tens*n/10)+' + '+skFmt(n*rest/100):'')+' = '+skFmt(a)+'.',
      p2+'% of '+n2+': 10% = '+n2/10+', 5% = '+n2/20+', so '+p2+'% = '+skFmt(n2*p2/100)+'.');
  },
  change(r,lv){
    const p=skPick(r,lv===1?[10,20,25,50]:lv===2?[5,15,30,40]:[12.5,35,45,60]);
    const old=40*skInt(r,3,8+lv*4),up=r()<.5,nw=old*(1+(up?p:-p)/100),diff=Math.abs(nw-old);
    const word=up?'increase':'decrease';
    return skQ('Percentage change','A course fee changed from '+skRs(old)+' to '+skRs(nw)+'. What is the percentage '+word+'?',
      skNum(r,p,[Math.round(diff/nw*10000)/100,diff,100-p],skPc),
      ['Change = '+skRs(Math.max(old,nw))+' − '+skRs(Math.min(old,nw))+' = '+skRs(diff)+'.',
       'Percentage change = change ÷ original value × 100.',
       skFmt(diff)+' ÷ '+skFmt(old)+' × 100 = '+skPc(p)+' '+word+'.'],
      'Always divide by the original (old) value. Dividing by the new value ('+skFmt(diff)+' ÷ '+skFmt(nw)+') is the most common trap and gives '+skPc(Math.round(diff/nw*10000)/100)+'.',
      '₹200 → ₹250: change ₹50, 50 ÷ 200 × 100 = 25% increase. Going back ₹250 → ₹200 is 50 ÷ 250 = 20% decrease.');
  },
  hcf(r,lv){
    const g=skPick(r,lv===1?[2,3,4,5]:lv===2?[4,6,8,12]:[12,14,15,18]);
    const [m,n]=skPick(r,[[2,3],[3,4],[2,5],[3,5],[4,5],[5,6],[3,7],[4,7],[5,7],[7,8]]);
    const a=g*m,b=g*n,lcm=g*m*n,askL=r()<.5;
    return skQ('HCF and LCM','Find the '+(askL?'LCM':'HCF')+' of '+a+' and '+b+'.',
      askL?skNum(r,lcm,[a*b,g*(m+n),lcm*2]):skNum(r,g,[g*2,m*n,Math.max(m,n)]),
      [a+' = '+g+' × '+m+' and '+b+' = '+g+' × '+n+'.',
       m+' and '+n+' share no common factor, so the largest common factor is '+g+' → HCF = '+g+'.',
       'LCM = HCF × '+m+' × '+n+' = '+lcm+'.',
       'Check: HCF × LCM = '+g+' × '+lcm+' = '+g*lcm+' = '+a+' × '+b+' ✓'],
      'HCF × LCM = product of the two numbers. If you know one of them, divide to get the other.',
      '12 and 18: 12 = 6 × 2, 18 = 6 × 3 → HCF 6, LCM 6 × 2 × 3 = 36.');
  },
  remainder(r,lv){
    const d=skPick(r,lv===1?[4,9]:lv===2?[4,9,11]:[8,9,11]);
    const N=skInt(r,lv===1?1000:10000,lv===3?999999:99999),digits=String(N).split('').map(Number);
    const rem=N%d;let steps;
    if(d===9){const s=digits.reduce((a,b)=>a+b,0);steps=['A number leaves the same remainder on division by 9 as the sum of its digits.','Digit sum = '+digits.join(' + ')+' = '+s+'.',s+' ÷ 9 leaves remainder '+rem+'.'];}
    else if(d===11){
      const alt=digits.slice().reverse().map((v,i)=>(i%2?'−':'+')+v).join(' ').replace(/^\+/,'');
      const s=digits.slice().reverse().reduce((a,v,i)=>a+(i%2?-v:v),0);
      steps=['For 11, take the alternating sum of digits starting from the right: '+alt+' = '+s+'.','That value leaves the same remainder as the number.',s+(s<0?' + 11 × '+Math.ceil(-s/11)+' = '+(s+11*Math.ceil(-s/11)):'')+' → remainder '+rem+'.'];}
    else{const k=d===4?2:3,tail=N%10**k;steps=['Only the last '+k+' digits decide divisibility by '+d+' (because '+10**k+' is a multiple of '+d+').','Last '+k+' digits: '+tail+'.',tail+' ÷ '+d+' leaves remainder '+rem+'.'];}
    const fill=Array.from({length:d},(_,i)=>String(i)).filter(v=>v!==String(rem));
    return skQ('Divisibility and remainders','What is the remainder when '+N+' is divided by '+d+'?',skText(r,String(rem),[],fill),steps,
      'Rules to memorise: 4 → last two digits, 8 → last three digits, 3 and 9 → digit sum, 11 → alternating digit sum.',
      '7,354 ÷ 9: digit sum 7+3+5+4 = 19 → 19 ÷ 9 leaves 1, so the remainder is 1.');
  },
  profit(r,lv){
    const p=skPick(r,[10,20,25,30,40]),cp=(lv===3?100:20)*skInt(r,3,15);
    const kind=lv===1?skPick(r,['pct','sp']):skPick(r,['pct','sp','cp']),gain=r()<.6;
    const sp=cp*(1+(gain?p:-p)/100);
    if(kind==='sp')return skQ('Profit and loss','An item costs '+skRs(cp)+'. At what price must it be sold to make a '+p+'% '+(gain?'profit':'loss')+'?',
      skNum(r,sp,[cp*(1+(gain?-p:p)/100),cp+(gain?p:-p),cp*p/100]),
      [(gain?'Profit':'Loss')+' is always a percentage of the cost price.',p+'% of '+skRs(cp)+' = '+skRs(cp*p/100)+'.','Selling price = '+skRs(cp)+(gain?' + ':' − ')+skRs(cp*p/100)+' = '+skRs(sp)+'.'],
      'Shortcut: multiply the cost price by '+(gain?'(100 + '+p+')':'(100 − '+p+')')+'/100 = '+(1+(gain?p:-p)/100)+'.',
      'Cost ₹500, profit 20%: 500 × 1.2 = ₹600. Loss 20%: 500 × 0.8 = ₹400.');
    if(kind==='cp'){const s=cp*(1+p/100);return skQ('Profit and loss','By selling a bag for '+skRs(s)+', a trader gains '+p+'%. What was the cost price?',
      skNum(r,cp,[s*(1-p/100),s-p,s*100/(100-p)]),
      ['The selling price is '+(100+p)+'% of the cost price.','So cost price = '+skRs(s)+' × 100 ÷ '+(100+p)+'.','= '+skRs(cp)+'.'],
      'Do not subtract '+p+'% of the selling price. The '+p+'% was calculated on the cost, so divide by '+(1+p/100)+' instead.',
      'Sold for ₹660 at 10% profit: 660 ÷ 1.1 = ₹600 (not 660 − 66 = ₹594).');}
    const diff=Math.abs(sp-cp);
    return skQ('Profit and loss','A phone bought for '+skRs(cp)+' is sold for '+skRs(sp)+'. Find the '+(gain?'profit':'loss')+' percentage.',
      skNum(r,p,[Math.round(diff/sp*10000)/100,diff,p+5],skPc),
      [(gain?'Profit':'Loss')+' = '+skRs(Math.max(sp,cp))+' − '+skRs(Math.min(sp,cp))+' = '+skRs(diff)+'.',(gain?'Profit':'Loss')+'% = '+(gain?'profit':'loss')+' ÷ cost price × 100.',skFmt(diff)+' ÷ '+skFmt(cp)+' × 100 = '+p+'%.'],
      'Profit and loss percentages use the cost price as the base unless the question says otherwise.',
      'Bought for ₹800, sold for ₹1,000: profit ₹200 → 200 ÷ 800 × 100 = 25%.');
  },
  discount(r,lv){
    if(lv>1&&r()<.6){
      const [a,b]=skShuffle(r,[10,20,25,30,40,50]).slice(0,2),eq=a+b-a*b/100;
      return skQ('Successive discounts','A shop gives a '+a+'% discount followed by another '+b+'% discount. What single discount is equivalent?',
        skNum(r,eq,[a+b,Math.abs(a-b),a+b+a*b/100],skPc),
        ['Start with a marked price of ₹100.','After '+a+'% off: ₹'+(100-a)+'.','Then '+b+'% off ₹'+(100-a)+' = ₹'+skFmt((100-a)*b/100)+' → ₹'+skFmt(100-eq)+'.','Total discount = 100 − '+skFmt(100-eq)+' = '+skPc(eq)+'.'],
        'Formula: a + b − ab/100. Successive discounts are always less than a + b because the second one applies to a smaller price.',
        '20% then 10%: 20 + 10 − 200/100 = 28%, not 30%.');
    }
    const mp=100*skInt(r,4,30),d=skPick(r,[5,10,15,20,25,30,40]),sp=mp*(1-d/100);
    return skQ('Discount','A jacket is marked at '+skRs(mp)+' with a '+d+'% discount. What is the selling price?',
      skNum(r,sp,[mp*d/100,mp*(1+d/100),sp-100]),
      ['Discount is a percentage of the marked price.',d+'% of '+skRs(mp)+' = '+skRs(mp*d/100)+'.','Selling price = '+skRs(mp)+' − '+skRs(mp*d/100)+' = '+skRs(sp)+'.'],
      'Multiply directly by (100 − '+d+')% = '+(1-d/100)+': '+skFmt(mp)+' × '+(1-d/100)+' = '+skFmt(sp)+'.',
      'Marked ₹1,200, 25% off: 1,200 × 0.75 = ₹900.');
  },
  simple(r,lv){
    const P=(lv===1?500:1000)*skInt(r,2,12),R=skPick(r,[4,5,6,8,10,12]),T=skInt(r,2,5),SI=P*R*T/100;
    if(lv>1&&r()<.5)return skQ('Simple interest',skRs(P)+' becomes '+skRs(P+SI)+' in '+T+' years at simple interest. What is the rate per year?',
      skNum(r,R,[R*T,Math.round(SI/T/P*1000)/10+1,SI*100/((P+SI)*T)],v=>skFmt(Math.round(v*100)/100)+'%'),
      ['Interest = '+skRs(P+SI)+' − '+skRs(P)+' = '+skRs(SI)+'.','SI = P × R × T ÷ 100, so R = SI × 100 ÷ (P × T).','R = '+skFmt(SI)+' × 100 ÷ ('+skFmt(P)+' × '+T+') = '+R+'%.'],
      'Separate the interest from the amount first. Amount = principal + interest.',
      '₹2,000 → ₹2,400 in 2 years: SI ₹400, R = 400 × 100 ÷ 4,000 = 10%.');
    return skQ('Simple interest','Find the simple interest on '+skRs(P)+' at '+R+'% per year for '+T+' years.',
      skNum(r,SI,[P*R/100,P+SI,SI*2]),
      ['SI = P × R × T ÷ 100.','= '+skFmt(P)+' × '+R+' × '+T+' ÷ 100.','= '+skRs(SI)+'.'],
      'Find one year’s interest ('+skRs(P*R/100)+') and multiply by the number of years.',
      '₹5,000 at 6% for 3 years: 300 per year × 3 = ₹900.');
  },
  compound(r,lv){
    const [R,T]=lv===3?skPick(r,[[10,3],[5,2],[15,2]]):skPick(r,[[10,2],[20,2]]);
    const P=(R===5||R===15?2000:1000)*skInt(r,1,lv===3?5:9);
    const years=[];let amount=P;
    for(let y=1;y<=T;y++){const i=Math.round(amount*R)/100;years.push('Year '+y+': '+R+'% of '+skRs(amount)+' = '+skRs(i));amount+=i;}
    const CI=Math.round((amount-P)*100)/100,SI=P*R*T/100;
    return skQ('Compound interest','Find the compound interest on '+skRs(P)+' at '+R+'% per year for '+T+' years (compounded yearly).',
      skNum(r,CI,[SI,amount,CI+P*R/100]),
      ['Compound interest earns interest on the previous interest too.',...years,'Total interest = '+skRs(CI)+' (simple interest would be only '+skRs(SI)+').'],
      'For 2 years, CI − SI = P × (R/100)². Here that check is '+skRs(P*(R/100)**2)+(T===2?' ✓':' for the first two years')+'.',
      '₹1,000 at 10% for 2 years: 100 + 110 = ₹210 (SI would be ₹200).');
  },
  ratio(r,lv){
    if(lv>1&&r()<.5){
      let p,q,s,t;
      do{[p,q]=skPick(r,[[2,3],[3,4],[1,2],[4,5],[5,6]]);[s,t]=skPick(r,[[2,5],[4,5],[3,7],[5,6],[6,7]]);}while(p*s===q*t);
      const ans=skRatio(p*s,q*t);
      return skQ('Ratio','If A : B = '+p+' : '+q+' and B : C = '+s+' : '+t+', find A : C.',
        skText(r,ans,[skRatio(p,t),skRatio(p*t,q*s),skRatio(p+s,q+t),skRatio(q*t,p*s)]),
        ['Make B the same in both ratios. B is '+q+' in the first and '+s+' in the second.','Multiply the first by '+s+' and the second by '+q+': A : B : C = '+p*s+' : '+q*s+' : '+q*t+'.','So A : C = '+p*s+' : '+q*t+' = '+ans+'.'],
        'Shortcut: A : C = (A × B′) : (B × C) — multiply the outer terms, then the inner terms: '+p+'×'+s+' : '+q+'×'+t+'.',
        'A:B = 2:3, B:C = 4:5 → A:B:C = 8:12:15 → A:C = 8:15.');
    }
    const [a,b]=skPick(r,[[2,3],[3,5],[4,5],[5,7],[3,4],[1,2]]),k=10*skInt(r,2,20),total=(a+b)*k;
    return skQ('Ratio','₹'+skFmt(total)+' is shared between Anil and Bala in the ratio '+a+' : '+b+'. How much does Anil get?',
      skNum(r,a*k,[b*k,total/a,Math.round(total*a/b)],skRs),
      ['Total parts = '+a+' + '+b+' = '+(a+b)+'.','One part = '+skFmt(total)+' ÷ '+(a+b)+' = '+skFmt(k)+'.','Anil gets '+a+' parts = '+a+' × '+skFmt(k)+' = '+skRs(a*k)+'.'],
      'Always find the value of ONE part first. Every share is then a simple multiplication.',
      '₹900 in the ratio 4 : 5 → 9 parts of ₹100 → ₹400 and ₹500.');
  },
  average(r,lv){
    if(lv>1&&r()<.6){
      const n=skInt(r,5,8),B=skInt(r,20,60),j=skInt(r,1,6),x=B+n*j,A=B+j;
      return skQ('Averages','The average of '+n+' numbers is '+A+'. When one number is removed, the average of the rest becomes '+B+'. What number was removed?',
        skNum(r,x,[A-B,n*j,x+n]),
        ['Sum of all '+n+' numbers = '+n+' × '+A+' = '+n*A+'.','Sum of the remaining '+(n-1)+' = '+(n-1)+' × '+B+' = '+(n-1)*B+'.','Removed number = '+n*A+' − '+(n-1)*B+' = '+x+'.'],
        'Averages questions are really sum questions: sum = average × count. Convert, subtract, done.',
        'Average of 4 numbers is 10 (sum 40). Remove one, average of 3 is 9 (sum 27). Removed number = 13.');
    }
    const vals=Array.from({length:4},()=>skInt(r,10,lv*40+20));
    const sum4=vals.reduce((a,b)=>a+b,0);let last=skInt(r,10,60);last+=(5-(sum4+last)%5)%5;vals.push(last);
    const sum=sum4+last,avg=sum/5;
    return skQ('Averages','Find the average of '+vals.join(', ')+'.',skNum(r,avg,[sum,avg+1,Math.round(sum/4)]),
      ['Add them: '+vals.join(' + ')+' = '+sum+'.','Divide by how many there are (5): '+sum+' ÷ 5 = '+avg+'.'],
      'Assumed-mean trick: pick a round number near the middle, average the differences and add it back.',
      '42, 45, 48: assume 45 → differences −3, 0, +3 → average difference 0 → answer 45.');
  },
  mixture(r){
    let u,v;do{u=skInt(r,1,5);v=skInt(r,1,5);}while(u===v);
    const c1=10*skInt(r,3,6),c2=c1+10*(u+v),m=c1+10*u,ans=skRatio(v,u);
    return skQ('Mixtures and alligation','Rice at ₹'+c1+'/kg is mixed with rice at ₹'+c2+'/kg so the mix is worth ₹'+m+'/kg. In what ratio (cheaper : dearer) are they mixed?',
      skText(r,ans,[skRatio(u,v),skRatio(c1,c2),skRatio(m-c1,c2-c1)],['1 : 4','4 : 1','3 : 2','2 : 3','3 : 4','4 : 3','1 : 5','5 : 2']),
      ['Alligation cross: write ₹'+c1+' and ₹'+c2+' on top and the mean ₹'+m+' in the middle.','Cheaper share = dearer − mean = '+c2+' − '+m+' = '+(c2-m)+'.','Dearer share = mean − cheaper = '+m+' − '+c1+' = '+(m-c1)+'.','Ratio = '+(c2-m)+' : '+(m-c1)+' = '+ans+'.'],
      'The cheaper item’s share comes from the dearer price’s distance to the mean — the numbers “cross over”. Swapping them is the most common mistake.',
      '₹20 and ₹50 mixed to ₹30: (50 − 30) : (30 − 20) = 20 : 10 = 2 : 1.');
  },
  ages(r){
    let a,b,k,t,A,B,g,c,d;
    do{[a,b]=skPick(r,[[3,4],[2,3],[4,5],[5,7],[3,5],[5,6],[1,2]]);k=skInt(r,2,9);t=skInt(r,2,15);A=a*k;B=b*k;g=skGcd(A+t,B+t);c=(A+t)/g;d=(B+t)/g;}while(d>12);
    const lhs=d*a-c*b,rhs=(c-d)*t,sg=lhs<0?-1:1;
    return skQ('Ages','The ages of Asha and Bhanu are in the ratio '+a+' : '+b+'. After '+t+' years the ratio will be '+c+' : '+d+'. What is Asha’s present age?',
      skNum(r,A,[B,A+t,k]),
      ['Let the present ages be '+a+'x and '+b+'x.','After '+t+' years: ('+a+'x + '+t+') : ('+b+'x + '+t+') = '+c+' : '+d+'.','Cross-multiply: '+d+'('+a+'x + '+t+') = '+c+'('+b+'x + '+t+') → '+sg*lhs+'x = '+sg*rhs+'.','x = '+k+', so Asha is '+a+' × '+k+' = '+A+' years old.'],
      'Both people age by the same number of years. Check your answer by plugging it back: ('+A+' + '+t+') : ('+B+' + '+t+') = '+(A+t)+' : '+(B+t)+' = '+c+' : '+d+' ✓',
      'Ratio 2 : 3 now, 3 : 4 after 5 years → 4(2x+5) = 3(3x+5) → x = 5 → ages 10 and 15.');
  },
  speed(r,lv){
    const type=lv===1?skPick(r,['convert','distance']):skPick(r,['convert','average','distance']);
    if(type==='convert'){const v=18*skInt(r,1,8);return skQ('Speed, distance and time','Convert '+v+' km/h to metres per second.',
      skNum(r,v*5/18,[v*18/5,v/5,v*5/18+5],v=>skFmt(v)+' m/s'),
      ['1 km = 1,000 m and 1 hour = 3,600 s.','So 1 km/h = 1,000/3,600 = 5/18 m/s.',v+' × 5/18 = '+v*5/18+' m/s.'],
      'km/h → m/s: multiply by 5/18. m/s → km/h: multiply by 18/5. Pick speeds that are multiples of 18 to make this instant.',
      '72 km/h × 5/18 = 20 m/s; 15 m/s × 18/5 = 54 km/h.');}
    if(type==='average'){const [x,y,av]=skPick(r,[[40,60,48],[30,60,40],[20,30,24],[60,90,72],[12,24,16],[45,90,60],[36,45,40]]);
      return skQ('Average speed','A cyclist rides to college at '+x+' km/h and returns by the same road at '+y+' km/h. What is the average speed for the whole trip?',
        skNum(r,av,[(x+y)/2,y-x,av+4],v=>skFmt(v)+' km/h'),
        ['Average speed = total distance ÷ total time, NOT the average of the two speeds.','For equal distances: average speed = 2xy ÷ (x + y).','= 2 × '+x+' × '+y+' ÷ '+(x+y)+' = '+av+' km/h.'],
        'If the time at each speed is equal, take the simple average. If the distance is equal, use 2xy/(x + y). The answer is always below the simple average.',
        'Take a 120 km road at 40 and 60 km/h: 3 h + 2 h = 5 h for 240 km → 48 km/h.');}
    const s=skInt(r,4,12)*5,t=skInt(r,2,6),half=r()<.5;
    return skQ('Speed, distance and time','A bus travels at '+s+' km/h for '+t+' hours'+(half?' and 30 minutes':'')+'. How far does it go?',
      skNum(r,s*(t+(half?.5:0)),[s*t,s*(t+.3),s+t],v=>skFmt(v)+' km'),
      ['Distance = speed × time.','Time = '+t+(half?'.5':'')+' hours'+(half?' (30 minutes = 0.5 h, not 0.3 h)':'')+'.',s+' × '+t+(half?'.5':'')+' = '+skFmt(s*(t+(half?.5:0)))+' km.'],
      'Convert minutes to hours by dividing by 60 before multiplying. 30 min = 0.5 h, 45 min = 0.75 h, 20 min = 1/3 h.',
      '60 km/h for 1 h 45 min = 60 × 1.75 = 105 km.');
  },
  trains(r,lv){
    const v=skPick(r,[36,54,72,90,108]),sp=v*5/18,t=skInt(r,6,16),L=sp*t;
    if(lv===1)return skQ('Trains','A '+L+' m long train runs at '+v+' km/h. How long does it take to cross a signal pole?',
      skNum(r,t,[L/v,t*2,Math.round(L/sp*18/5)],v=>skFmt(Math.round(v*100)/100)+' s'),
      ['Crossing a pole means the train covers its own length: '+L+' m.','Speed = '+v+' × 5/18 = '+sp+' m/s.','Time = '+L+' ÷ '+sp+' = '+t+' s.'],
      'A pole or a person has no length, so distance = train length only.',
      '200 m train at 72 km/h (20 m/s) crosses a pole in 10 s.');
    if(lv===2||r()<.5){const t2=skInt(r,4,14),P=sp*t2;
      return skQ('Trains','A '+L+' m long train runs at '+v+' km/h. How long does it take to cross a '+P+' m platform?',
        skNum(r,t+t2,[t,t2,Math.round((L+P)/v)],v=>skFmt(v)+' s'),
        ['To cross a platform the train must cover its own length plus the platform: '+L+' + '+P+' = '+(L+P)+' m.','Speed = '+v+' × 5/18 = '+sp+' m/s.','Time = '+(L+P)+' ÷ '+sp+' = '+(t+t2)+' s.'],
        'Platform, bridge or another train: add the lengths. Pole or person: train length only.',
        '150 m train, 250 m bridge, 20 m/s → 400 ÷ 20 = 20 s.');}
    const v2=skPick(r,[36,54,72]),rel=(v+v2)*5/18,T=skInt(r,5,12),tot=rel*T,L1=Math.round(tot*.55/10)*10,L2=tot-L1;
    return skQ('Trains','Two trains, '+L1+' m and '+L2+' m long, run towards each other at '+v+' km/h and '+v2+' km/h. How long do they take to cross each other?',
      skNum(r,T,[Math.round(tot/((v-v2||1)*5/18)*10)/10,T*2,Math.round(tot/(v+v2)*10)/10],v=>skFmt(v)+' s'),
      ['Opposite directions: relative speed = '+v+' + '+v2+' = '+(v+v2)+' km/h = '+(v+v2)+' × 5/18 = '+rel+' m/s.','Distance = sum of lengths = '+L1+' + '+L2+' = '+tot+' m.','Time = '+tot+' ÷ '+rel+' = '+T+' s.'],
      'Opposite directions → add speeds. Same direction → subtract speeds. Lengths always add.',
      'Trains of 100 m and 150 m at 54 and 36 km/h approaching: 90 km/h = 25 m/s → 250 ÷ 25 = 10 s.');
  },
  work(r,lv){
    const mode=lv===1?'together':lv===2?skPick(r,['together','pipes']):skPick(r,['pipes','alone']);
    if(mode==='pipes'){const [a,b,t]=skPick(r,[[10,15,30],[12,20,30],[6,10,15],[8,12,24],[20,30,60]]);
      return skQ('Pipes and cisterns','Pipe A fills a tank in '+a+' hours. Pipe B empties it in '+b+' hours. If both are opened together, how long will the tank take to fill?',
        skNum(r,t,[a*b/(a+b),b-a,a+b],v=>skFmt(v)+' h'),
        ['In 1 hour A fills 1/'+a+' and B empties 1/'+b+' of the tank.','Net per hour = 1/'+a+' − 1/'+b+' = 1/'+t+'.','So the tank fills in '+t+' hours.'],
        'LCM method: take the tank as '+(a*b/skGcd(a,b))+' units. A adds '+(a*b/skGcd(a,b))/a+' per hour, B removes '+(a*b/skGcd(a,b))/b+' → net '+((a*b/skGcd(a,b))/a-(a*b/skGcd(a,b))/b)+' per hour.',
        'Fill in 6 h, empty in 12 h: 1/6 − 1/12 = 1/12 → 12 hours.');}
    const [a,b,t]=skPick(r,[[12,24,8],[10,15,6],[20,30,12],[6,12,4],[12,36,9],[15,30,10],[24,40,15],[18,36,12]]);
    if(mode==='alone')return skQ('Time and work','A and B together finish a job in '+t+' days. A alone takes '+a+' days. How long will B take alone?',
      skNum(r,b,[a-t,a+t,Math.round(a*t/(a+t)*10)/10],v=>skFmt(v)+' days'),
      ['Together per day: 1/'+t+'. A per day: 1/'+a+'.','B per day = 1/'+t+' − 1/'+a+' = 1/'+b+'.','B alone takes '+b+' days.'],
      'Work rates add; days do not. Always convert days to “fraction of the job per day”.',
      'Together 6 days, A alone 10 days: 1/6 − 1/10 = 1/15 → B takes 15 days.');
    return skQ('Time and work','A can finish a job in '+a+' days and B in '+b+' days. Working together, how many days will they take?',
      skNum(r,t,[(a+b)/2,a+b,b-a],v=>skFmt(v)+' days'),
      ['A does 1/'+a+' of the job per day; B does 1/'+b+'.','Together: 1/'+a+' + 1/'+b+' = 1/'+t+' per day.','So together they need '+t+' days.'],
      'Shortcut for two people: ab ÷ (a + b) = '+a*b+' ÷ '+(a+b)+' = '+t+'. The answer must be less than the faster worker’s time.',
      'A in 10 days, B in 15 days → 150 ÷ 25 = 6 days.');
  },
  counting(r,lv){
    const kind=lv===1?skPick(r,['arrange','choose']):lv===2?skPick(r,['choose','word']):skPick(r,['word','together']);
    if(kind==='arrange'){const n=skInt(r,4,7);return skQ('Permutations','In how many ways can '+n+' different books be arranged on a shelf?',
      skNum(r,skFact(n),[skFact(n-1),n*n,skFact(n)/2]),
      ['The first place can take any of '+n+' books, the next '+(n-1)+', and so on.','Total = '+Array.from({length:n},(_,i)=>n-i).join(' × ')+' = '+n+'!.','= '+skFmt(skFact(n))+'.'],
      'Order matters → permutation (n!). Order doesn’t matter → combination (nCr).',
      '3 books: 3 × 2 × 1 = 6 arrangements (ABC, ACB, BAC, BCA, CAB, CBA).');}
    if(kind==='choose'){const n=skInt(r,5,10),k=skInt(r,2,4);return skQ('Combinations','In how many ways can a team of '+k+' be chosen from '+n+' students?',
      skNum(r,skC(n,k),[skFact(n)/skFact(n-k),skC(n,k-1),n*k]),
      ['A team is a group — order does not matter, so use combinations.',n+'C'+k+' = '+n+'! ÷ ('+k+'! × '+(n-k)+'!).','= '+Array.from({length:k},(_,i)=>n-i).join(' × ')+' ÷ '+skFact(k)+' = '+skC(n,k)+'.'],
      'nCr = nCn−r. For 10C8 compute 10C2 = 45 instead.',
      'Choose 2 from 5: 5 × 4 ÷ 2 = 10.');}
    if(kind==='together'){const n=skInt(r,4,7),ans=skFact(n-1)*2;return skQ('Permutations','In how many ways can '+n+' friends stand in a line if two of them, Ravi and Sita, must stand together?',
      skNum(r,ans,[skFact(n-1),skFact(n),skFact(n)-ans]),
      ['Tie Ravi and Sita into one block. Now there are '+(n-1)+' units to arrange: '+(n-1)+'! = '+skFact(n-1)+'.','Inside the block they can swap: 2! = 2.','Total = '+skFact(n-1)+' × 2 = '+ans+'.'],
      'Must be together → glue them and multiply by their internal arrangements. Never together → total − together.',
      '4 people with A and B together: 3! × 2 = 12.');}
    const [w,count,detail]=skPick(r,[['APPLE',60,'P twice'],['LETTER',180,'E twice and T twice'],['SCHOOL',360,'O twice'],['COFFEE',180,'F twice and E twice'],['BANANA',60,'A three times and N twice'],['PYTHON',720,'no repeats'],['ORANGE',720,'no repeats'],['CANNON',120,'N three times']]);
    return skQ('Permutations with repeats','How many different arrangements can be made from the letters of the word '+w+'?',
      skNum(r,count,[skFact(w.length),skFact(w.length)/2,count*2]),
      [w+' has '+w.length+' letters with '+detail+'.','Arrangements = '+w.length+'! ÷ (factorial of each repeat count).','= '+skFmt(skFact(w.length))+' ÷ '+skFact(w.length)/count+' = '+count+'.'],
      'Divide by the factorial of each repeated letter because swapping identical letters makes no new word.',
      'ALL: 3!/2! = 3 (ALL, LAL, LLA).');
  },
  probability(r,lv){
    const kind=lv===1?skPick(r,['dice','cards','coin']):skPick(r,['dice','cards','balls','coin']);
    if(kind==='dice'){const s=skInt(r,3,11),c=6-Math.abs(s-7);
      const ways=[];for(let i=1;i<=6;i++){const j=s-i;if(j>=1&&j<=6)ways.push('('+i+','+j+')');}
      return skQ('Probability','Two dice are rolled. What is the probability that the sum is '+s+'?',
        skText(r,skFrac(c,36),[skFrac(c,12),skFrac(c+1,36),skFrac(1,s)],[skFrac(c,6),skFrac(c-1||2,36),'1/36']),
        ['Total outcomes = 6 × 6 = 36.','Favourable outcomes: '+ways.join(', ')+' → '+c+'.','P = '+c+'/36 = '+skFrac(c,36)+'.'],
        'Sums are symmetric around 7: sum 7 has 6 ways, 6 and 8 have 5, 5 and 9 have 4, and so on down to 2 and 12 with 1.',
        'Sum of 4: (1,3), (2,2), (3,1) → 3/36 = 1/12.');}
    if(kind==='cards'){const [label,n,why]=skPick(r,[['a king',4,'There are 4 kings'],['a heart',13,'There are 13 hearts'],['a face card (J, Q or K)',12,'3 face cards × 4 suits = 12'],['a red card',26,'Hearts and diamonds give 26'],['a red king',2,'Kings of hearts and diamonds'],['an ace or a king',8,'4 aces + 4 kings'],['a black face card',6,'3 face cards × 2 black suits']]);
      return skQ('Probability','One card is drawn from a well-shuffled deck of 52. What is the probability that it is '+label+'?',
        skText(r,skFrac(n,52),[skFrac(n,13),skFrac(n+1,52),skFrac(52-n,52)],['1/2','1/4','1/26','3/13','1/13']),
        ['Total outcomes = 52.',why+'.','P = '+n+'/52 = '+skFrac(n,52)+'.'],
        'A deck has 4 suits × 13 ranks. 26 red, 26 black, 12 face cards, 4 of each rank.',
        'P(queen of spades) = 1/52; P(a spade) = 13/52 = 1/4.');}
    if(kind==='coin'){const n=skInt(r,2,4),atLeast=r()<.5,tot=2**n;
      return skQ('Probability',n+' coins are tossed. What is the probability of getting '+(atLeast?'at least one head':'exactly one head')+'?',
        skText(r,skFrac(atLeast?tot-1:n,tot),[skFrac(1,tot),skFrac(atLeast?n:tot-1,tot),'1/2'],[skFrac(n-1,tot),skFrac(1,n),'1/3','2/3','5/8','3/8','1']),
        atLeast?['Total outcomes = 2^'+n+' = '+tot+'.','“At least one head” is everything except all tails (1 outcome).','P = 1 − 1/'+tot+' = '+skFrac(tot-1,tot)+'.']
          :['Total outcomes = 2^'+n+' = '+tot+'.','Exactly one head: the head can be on any of '+n+' coins → '+n+' outcomes.','P = '+n+'/'+tot+' = '+skFrac(n,tot)+'.'],
        '“At least one” questions: use 1 − P(none). It is almost always faster.',
        '3 coins, at least one head: 1 − 1/8 = 7/8.');}
    const red=skInt(r,2,6),blue=skInt(r,2,6),n=red+blue,two=lv===3||r()<.5;
    return skQ('Probability','A bag has '+red+' red and '+blue+' blue balls. '+(two?'Two balls are drawn together. What is the probability that both are red?':'One ball is drawn. What is the probability that it is red?'),
      two?skText(r,skFrac(skC(red,2),skC(n,2)),[skFrac(red*red,n*n),skFrac(red,n),skFrac(2,n)],[skFrac(1,n),skFrac(blue,n),'1/2','1/3','1/4'])
        :skText(r,skFrac(red,n),[skFrac(red,blue),skFrac(blue,n),skFrac(1,red)],[skFrac(1,n),'1/2','1/3','2/3','1/4','3/4']),
      two?['Ways to choose any 2 balls = '+n+'C2 = '+skC(n,2)+'.','Ways to choose 2 red = '+red+'C2 = '+skC(red,2)+'.','P = '+skC(red,2)+'/'+skC(n,2)+' = '+skFrac(skC(red,2),skC(n,2))+'.']
        :['Total balls = '+red+' + '+blue+' = '+n+'.','Red balls = '+red+'.','P = '+red+'/'+n+' = '+skFrac(red,n)+'.'],
      'Probability = favourable ÷ total. Drawing “together” means without replacement, so use combinations.',
      '3 red, 2 blue, draw 2: 3C2/5C2 = 3/10.');
  }
};

/* ---------- Logical reasoning generators ---------- */
const skLetters='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const logicGen={
  series(r,lv){
    const kinds=lv===1?['add','double']:lv===2?['add','square','grow','mult']:['square','grow','mult','alt','cube'];
    const kind=skPick(r,kinds);let terms,next,steps,tip;
    if(kind==='add'){const a=skInt(r,2,30),d=skInt(r,3,12);terms=[0,1,2,3,4].map(i=>a+i*d);next=a+5*d;
      steps=['Differences: '+terms.slice(1).map((t,i)=>t-terms[i]).join(', ')+' — constant.','Each term adds '+d+'.','Next = '+terms[4]+' + '+d+' = '+next+'.'];tip='Constant differences mean an arithmetic series.';}
    else if(kind==='double'){const a=skInt(r,2,7),m=skPick(r,[2,3]);terms=[0,1,2,3,4].map(i=>a*m**i);next=a*m**5;
      steps=['Ratios: each term ÷ the previous = '+m+'.','Each term is multiplied by '+m+'.','Next = '+terms[4]+' × '+m+' = '+next+'.'];tip='If differences grow fast, try dividing consecutive terms.';}
    else if(kind==='square'){const k=skInt(r,2,9),c=skPick(r,[0,1,-1,2]);terms=[0,1,2,3,4].map(i=>(k+i)**2+c);next=(k+5)**2+c;
      steps=['Compare each term with a perfect square: '+terms.map((t,i)=>t+' = '+(k+i)+'²'+(c?(c>0?' + ':' − ')+Math.abs(c):'')).join(', ')+'.','The base increases by 1 each time.','Next = '+(k+5)+'²'+(c?(c>0?' + ':' − ')+Math.abs(c):'')+' = '+next+'.'];tip='Know squares up to 30² and cubes up to 15³ — series makers love them.';}
    else if(kind==='cube'){const k=skInt(r,1,5);terms=[0,1,2,3,4].map(i=>(k+i)**3);next=(k+5)**3;
      steps=['These are cubes: '+terms.map((t,i)=>(k+i)+'³').join(', ')+'.','Next = '+(k+5)+'³ = '+next+'.'];tip='Cubes to remember: 1, 8, 27, 64, 125, 216, 343, 512, 729, 1000.';}
    else if(kind==='grow'){const a=skInt(r,1,20),d=skInt(r,1,4),s=skInt(r,1,3);terms=[a];for(let i=0;i<4;i++)terms.push(terms[i]+d+i*s);next=terms[4]+d+4*s;
      steps=['First differences: '+terms.slice(1).map((t,i)=>t-terms[i]).join(', ')+'.','The differences themselves increase by '+s+'.','Next difference = '+(d+4*s)+' → next term = '+terms[4]+' + '+(d+4*s)+' = '+next+'.'];tip='If the first differences aren’t constant, take differences again (second differences).';}
    else if(kind==='mult'){const a=skInt(r,1,5),m=skPick(r,[2,3]),c=skPick(r,[1,-1,2]);terms=[a];for(let i=0;i<4;i++)terms.push(terms[i]*m+c);next=terms[4]*m+c;
      steps=['Check “× something ± something”: '+terms.slice(1).map((t,i)=>terms[i]+' × '+m+(c>0?' + ':' − ')+Math.abs(c)+' = '+t).join('; ')+'.','Rule: × '+m+(c>0?' + ':' − ')+Math.abs(c)+'.','Next = '+terms[4]+' × '+m+(c>0?' + ':' − ')+Math.abs(c)+' = '+next+'.'];tip='When terms roughly double or triple but not exactly, look for × n ± c.';}
    else{const a=skInt(r,2,20),b=skInt(r,30,60),d1=skInt(r,2,6),d2=skInt(r,2,6);terms=[a,b,a+d1,b-d2,a+2*d1];next=b-2*d2;
      steps=['Two series are interleaved. Odd positions: '+a+', '+(a+d1)+', '+(a+2*d1)+' (+'+d1+').','Even positions: '+b+', '+(b-d2)+' (−'+d2+').','The 6th term is an even position → '+(b-d2)+' − '+d2+' = '+next+'.'];tip='If the series jumps up and down, split it into odd and even positions.';}
    const shown=terms.join(', ');const d=terms[4]-terms[3];
    return skQ('Number series','What comes next? '+shown+', ?',skNum(r,next,[terms[4]+d,next+1,next-2,next+d]),steps,tip,
      '2, 6, 12, 20, 30, ? → differences 4, 6, 8, 10 → next difference 12 → 42.');
  },
  letters(r,lv){
    if(lv>1&&r()<.4){const s=skInt(r,0,8),out=[0,1,2,3].map(i=>skLetters[s+i]+skLetters[25-s-i]),nx=skLetters[s+4]+skLetters[21-s];
      return skQ('Letter series','What comes next? '+out.join(', ')+', ?',skText(r,nx,[skLetters[s+4]+skLetters[22-s],skLetters[s+5]+skLetters[21-s],skLetters[21-s]+skLetters[s+4]]),
        ['First letters move forward: '+out.map(x=>x[0]).join(', ')+' → '+skLetters[s+4]+'.','Second letters move backward: '+out.map(x=>x[1]).join(', ')+' → '+skLetters[21-s]+'.','Each pair is a letter and its opposite (positions add to 27).'],
        'Opposite letters add to 27: A–Z, B–Y, C–X, D–W, E–V … “Me–Nu” (M=13, N=14) is the middle.',
        'AZ, CX, EV, ? → G (A, C, E, G) and T (Z, X, V, T) → GT.');}
    const k=skInt(r,2,lv===3?5:4),back=lv===3&&r()<.5,start=back?skInt(r,5*k,25):skInt(r,0,25-5*k);
    const idx=[0,1,2,3,4,5].map(i=>start+(back?-k:k)*i),out=idx.slice(0,5).map(i=>skLetters[i]),nx=skLetters[idx[5]];
    const near=[idx[5]+1,idx[5]-1,idx[5]+(back?-1:1)*k].filter(i=>i>=0&&i<26).map(i=>skLetters[i]);
    return skQ('Letter series','What comes next? '+out.join(', ')+', ?',skText(r,nx,near,skLetters.split('')),
      ['Convert to positions (A = 1): '+idx.slice(0,5).map(i=>i+1).join(', ')+'.','Each step '+(back?'subtracts ':'adds ')+k+'.','Next position = '+(idx[5]+1)+' → '+nx+'.'],
      'Remember “EJOTY”: E = 5, J = 10, O = 15, T = 20, Y = 25. Count from the nearest one.',
      'B, E, H, K, ? → positions 2, 5, 8, 11 (+3) → 14 = N.');
  },
  oddOne(r){
    const primes=[11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97];
    const fakes=[21,27,33,39,49,51,57,63,69,77,87,91,93];
    const squares=[16,25,36,49,64,81,100,121,144,169,196,225];
    const kind=skPick(r,['prime','square','seven']);let group,odd,rule,steps;
    const factor=n=>{for(let i=2;i*i<=n;i++)if(n%i===0)return i+' × '+n/i;return '';};
    if(kind==='prime'){group=skShuffle(r,primes).slice(0,3);odd=skPick(r,fakes);rule='prime numbers';steps=[group.join(', ')+' are prime — divisible only by 1 and themselves.',odd+' = '+factor(odd)+', so it is not prime.'];}
    else if(kind==='square'){const sq=skShuffle(r,squares).slice(0,4);group=sq.slice(0,3);odd=sq[3]+skPick(r,[-1,1,2]);rule='perfect squares';steps=[group.map(n=>n+' = '+Math.sqrt(n)+'²').join(', ')+'.',odd+' lies between '+Math.floor(Math.sqrt(odd))+'² and '+Math.ceil(Math.sqrt(odd))+'², so it is not a perfect square.'];}
    else{group=skShuffle(r,[14,21,28,35,42,56,63,77,84,91,98]).slice(0,3);odd=skPick(r,[51,57,65,69,75,85,87,93]);rule='multiples of 7';steps=[group.map(n=>n+' = 7 × '+n/7).join(', ')+'.',odd+' ÷ 7 leaves remainder '+odd%7+', so it is not a multiple of 7.'];}
    return skQ('Odd one out','Which number does not belong with the others?',skText(r,String(odd),group.map(String)),
      ['Look for a property shared by three numbers.','Three of them are '+rule+'.',...steps],
      'Common hidden properties: prime, perfect square/cube, multiple of 7 or 11, digit sum, even/odd.',
      '17, 23, 29, 51: 51 = 3 × 17, the others are prime.');
  },
  coding(r,lv){
    const words=['CODE','JAVA','LOGIC','TRAIN','PLACE','SKILL','DATA','CLOUD','QUEST','MOUSE','TABLE','PRINT','SHIFT','BRAIN','STACK','QUEUE'];
    const [ex,tw]=skShuffle(r,words);
    const k=skPick(r,lv===1?[1,2]:lv===2?[-1,-2,3]:[2,3,-3]),rev=lv===3&&r()<.5;
    const shift=(w,s)=>w.split('').map(c=>skLetters[(skLetters.indexOf(c)+s+26)%26]).join('');
    const enc=w=>{const s=shift(w,k);return rev?s.split('').reverse().join(''):s;};
    const ans=enc(tw),rule=(k>0?'+':'−')+Math.abs(k);
    return skQ('Coding–decoding','In a code language, '+ex+' is written as '+enc(ex)+'. How is '+tw+' written in that code?',
      skText(r,ans,[shift(tw,k+1),shift(tw,-k),rev?shift(tw,k):enc(tw).split('').reverse().join(''),shift(tw,k-1)]),
      ['Compare letter by letter: '+ex.split('').map(c=>c+'→'+shift(c,k)).join(', ')+' (each letter '+rule+').',rev?'The shifted word is then written in reverse order.':'The order of letters stays the same.','Apply the same rule to '+tw+': '+tw.split('').map(c=>c+'→'+shift(c,k)).join(', ')+(rev?', then reverse':'')+' → '+ans+'.'],
      'Write positions above the letters (A = 1 … Z = 26). Check the first two letters to find the shift, then confirm with a third.',
      'If CAT → DBU (+1), then DOG → EPH.');
  },
  direction(r){
    const [p,q,h]=skPick(r,[[3,4,5],[6,8,10],[5,12,13],[8,6,10],[9,12,15],[12,5,13]]);
    const up=r()<.5,east=r()<.5,c=up?skInt(r,2,10):p+skInt(r,2,8),a=up?c+p:c-p;
    const t1=east?'right':'left',t3=east?'right':'left';
    const dir=(up?'North':'South')+'-'+(east?'East':'West'),opp=(up?'South':'North')+'-'+(east?'West':'East'),mix=(up?'North':'South')+'-'+(east?'West':'East');
    return skQ('Direction sense','Ravi walks '+a+' m north, turns '+t1+' and walks '+q+' m, then turns '+t3+' and walks '+c+' m. How far is he from his starting point, and in which direction?',
      skText(r,h+' m '+dir,[h+' m '+opp,(a+q+c)+' m '+dir,h+' m '+mix]),
      ['Put the start at (0, 0) with north as +y and east as +x.','After '+a+' m north: (0, '+a+'). Turning '+t1+' from north faces '+(east?'east':'west')+': ('+(east?'':'−')+q+', '+a+').','Turning '+t3+' again faces south: ('+(east?'':'−')+q+', '+(a-c<0?'−'+(c-a):a-c)+').','Distance = √('+q+'² + '+p+'²) = '+h+' m, towards the '+dir+'.'],
      'Draw it. Right turns go clockwise (N → E → S → W), left turns anticlockwise. Use Pythagoras for the straight-line distance.',
      'Walk 4 m north, right 3 m → 5 m North-East of start.');
  },
  clock(r,lv){
    const h=skInt(r,1,12),m=lv===1?skPick(r,[0,15,30,45]):lv===2?5*skInt(r,0,11):skInt(r,1,59);
    let th=Math.abs(30*h-5.5*m);if(th>180)th=360-th;
    let wrong=Math.abs(30*h-6*m)%360;if(wrong>180)wrong=360-wrong;
    const deg=v=>skFmt(v)+'°';
    return skQ('Clocks','What is the smaller angle between the hour and minute hands at '+h+':'+String(m).padStart(2,'0')+'?',
      skNum(r,th,[wrong,360-th,th+15],deg),
      ['Minute hand: 6° per minute → '+6*m+'°.','Hour hand: 30° per hour + 0.5° per minute → 30 × '+h+' + 0.5 × '+m+' = '+skFmt(30*h+.5*m)+'°.','Difference = |30h − 5.5m| = |'+30*h+' − '+skFmt(5.5*m)+'| = '+skFmt(Math.abs(30*h-5.5*m))+'°'+(Math.abs(30*h-5.5*m)>180?' → smaller angle = 360 − that = '+deg(th):'')+'.'],
      'Formula: θ = |30H − 5.5M|. If θ > 180°, subtract it from 360°. Forgetting the hour hand’s 0.5°/minute drift is the classic trap ('+deg(wrong)+').',
      '3:30 → |90 − 165| = 75°.');
  },
  calendar(r,lv){
    if(lv===1||r()<.5){const start=skInt(r,0,6),n=skInt(r,10,300),ans=skDays[(start+n)%7];
      return skQ('Calendars','Today is '+skDays[start]+'. What day of the week will it be after '+n+' days?',skText(r,ans,[skDays[(start+n+1)%7],skDays[(start+n+6)%7],skDays[(start+n%10)%7]],skDays),
        ['A week repeats every 7 days, so only the remainder matters.',n+' ÷ 7 = '+Math.floor(n/7)+' weeks remainder '+n%7+' (odd days).',skDays[start]+' + '+n%7+' days = '+ans+'.'],
        'Divide by 7 and count only the remainder (“odd days”) forward.',
        'Monday + 100 days: 100 = 14 × 7 + 2 → Wednesday.');}
    const months=[['January',31,'February'],['March',31,'April'],['April',30,'May'],['May',31,'June'],['June',30,'July'],['July',31,'August'],['August',31,'September'],['September',30,'October'],['October',31,'November'],['November',30,'December']];
    const [m1,len,m2]=skPick(r,months),d=skInt(r,1,28),w=skInt(r,0,6),ans=skDays[(w+len)%7];
    return skQ('Calendars','If '+d+' '+m1+' is a '+skDays[w]+', what day of the week is '+d+' '+m2+(m1==='January'?' (not a leap year)':'')+'?',
      skText(r,ans,[skDays[(w+len+1)%7],skDays[w],skDays[(w+len+6)%7]],skDays),
      [m1+' has '+len+' days, so '+d+' '+m2+' is '+len+' days later.',len+' ÷ 7 leaves '+len%7+' odd days.',skDays[w]+' + '+len%7+' = '+ans+'.'],
      'Odd days per month: 31-day month → 3, 30-day month → 2, February → 0 (or 1 in a leap year).',
      'If 5 March is a Friday, 5 April is Friday + 3 = Monday.');
  }
};

/* ---------- Curated banks: [prompt, [correct, ...wrong], why, tip, example] ---------- */
const skBanks={
  bloodRelations:[
    ['Pointing to a man, Riya says, “He is the son of my grandfather’s only son.” How is the man related to Riya?',['Brother','Cousin','Father','Uncle'],'Riya’s grandfather’s only son must be Riya’s father. The son of Riya’s father is Riya’s brother.','Decode from the far end: replace each phrase with a simpler one (“my grandfather’s only son” → “my father”).','“My mother’s only daughter” = me (if I am female) or my sister.'],
    ['A is B’s sister. C is B’s mother. D is C’s father. How is A related to D?',['Granddaughter','Daughter','Grandmother','Niece'],'C is the mother of A and B. D is C’s father, so D is A’s grandfather. A is female (a sister), so A is D’s granddaughter.','Draw a family tree: generations go down, spouses go sideways. Mark gender with + and −.','X is Y’s son, Y is Z’s daughter → X is Z’s grandson.'],
    ['Introducing a woman, Arjun says, “Her mother is the only daughter of my mother.” How is the woman related to Arjun?',['Niece','Sister','Daughter','Cousin'],'The only daughter of Arjun’s mother is Arjun’s sister. The woman’s mother is Arjun’s sister, so the woman is Arjun’s niece.','Replace “only daughter of my mother” with “my sister” immediately.','“His father is my father’s only son” — the speaker is his father.'],
    ['M is the father of N. N is the sister of O. O is the husband of P. How is M related to P?',['Father-in-law','Father','Brother-in-law','Uncle'],'M is the father of N and O. O is P’s husband, so M is the father of P’s husband — P’s father-in-law.','In-law relations come through a spouse. Find the spouse first, then the relation.','Your wife’s brother is your brother-in-law.'],
    ['Karan’s mother is Vijay’s sister. How is Karan related to Vijay?',['Nephew','Son','Brother','Cousin'],'Vijay is the brother of Karan’s mother, so Vijay is Karan’s maternal uncle. Karan (male) is Vijay’s nephew.','Uncle/aunt ↔ nephew/niece are reverse relations. Use the gender of the person asked about.','Your father’s sister’s daughter is your cousin.'],
    ['If “A + B” means A is the father of B and “A × B” means A is the sister of B, what does P × Q + R mean?',['P is R’s aunt','P is R’s mother','P is R’s sister','P is R’s grandmother'],'P × Q: P is Q’s sister. Q + R: Q is R’s father. So P is the sister of R’s father — R’s aunt.','Translate each symbol into a sentence, then chain them from left to right.','A + B × C: A is the father of B, B is the sister of C → A is C’s father too.'],
    ['Sita’s brother’s father’s wife is Sita’s:',['Mother','Aunt','Sister','Grandmother'],'Sita’s brother’s father is Sita’s father. Her father’s wife is Sita’s mother.','Simplify each possessive step by step from the left.','My sister’s husband’s son is my nephew.'],
    ['Pointing to a photo, Neha says, “His father is the only son of my father.” How is the man in the photo related to Neha (who is female)?',['Nephew','Son','Brother','Father'],'The only son of Neha’s father is Neha’s brother. The man’s father is Neha’s brother, so the man is Neha’s nephew.','“Only son of my father” = my brother when the speaker is female (she cannot be the son).','If a male speaker said the same thing, the man would be his son.']
  ],
  syllogisms:[
    ['Statements: All coders are learners. All learners are curious.\nConclusions: I. All coders are curious. II. Some curious people are coders.',['Both I and II follow','Only I follows','Only II follows','Neither follows'],'Coders ⊂ learners ⊂ curious, so every coder is curious (I). Since coders exist inside “curious”, some curious people are coders (II).','Draw circles inside circles for “All”. A conclusion follows only if it is true in every possible diagram.','All A are B, all B are C → all A are C, and some C are A.'],
    ['Statements: Some pens are books. All books are bags.\nConclusions: I. Some pens are bags. II. All bags are pens.',['Only I follows','Only II follows','Both follow','Neither follows'],'The pens that are books are inside “bags”, so some pens are bags (I). Nothing forces every bag to be a pen (II fails).','“Some + All” gives “Some”. “All” in a conclusion is rarely forced unless both statements say “All”.','Some students are athletes, all athletes are fit → some students are fit.'],
    ['Statements: No cat is a dog. All dogs are pets.\nConclusions: I. No pet is a cat. II. Some pets are not cats.',['Only II follows','Only I follows','Both follow','Neither follows'],'Dogs are pets and no dog is a cat, so the pets that are dogs are not cats (II). Cats could still be pets, so I does not follow.','A “No” statement combined with “All” usually gives a “Some … are not” conclusion.','No fish is a bird, all birds fly → some flying things are not fish.'],
    ['Statements: All laptops are devices. Some devices are phones.\nConclusions: I. Some laptops are phones. II. Some phones are laptops.',['Neither follows','Only I follows','Only II follows','Both follow'],'The phones might be devices that are not laptops. Since the overlap between laptops and phones is not forced, neither conclusion follows.','If the middle term (devices) is not fully covered by an “All” statement, there is no certain link.','All cats are animals, some animals are dogs → nothing definite about cats and dogs.'],
    ['Statements: Some students are athletes. Some athletes are singers.\nConclusions: I. Some students are singers. II. No student is a singer.',['Either I or II follows','Only I follows','Only II follows','Neither follows'],'Neither is certain by itself, but together they cover every possibility: either some students are singers or none are. That complementary pair makes it “Either I or II”.','“Some … are” and “No … is” on the same two terms form an either–or pair when neither follows alone.','Some A are B, some B are C → either some A are C, or no A is C.'],
    ['Statements: All roses are flowers. No flower is a tree.\nConclusions: I. No rose is a tree. II. Some trees are roses.',['Only I follows','Only II follows','Both follow','Neither follows'],'Roses sit inside flowers and flowers never touch trees, so roses never touch trees (I). II contradicts I.','“All + No” gives “No”. Anything inside a circle cannot overlap what the circle avoids.','All whales are mammals, no mammal is a fish → no whale is a fish.'],
    ['Statements: Some engineers are artists. No artist is lazy.\nConclusions: I. Some engineers are not lazy. II. All engineers are lazy.',['Only I follows','Only II follows','Both follow','Neither follows'],'The engineers who are artists cannot be lazy, so some engineers are not lazy (I). That directly rules out II.','“Some + No” gives “Some … are not”.','Some fruits are sweet, nothing sweet is sour → some fruits are not sour.'],
    ['Statements: All A are B. All B are C.\nConclusions: I. All C are A. II. Some C are A.',['Only II follows','Only I follows','Both follow','Neither follows'],'A ⊂ B ⊂ C, so some C are A (II). C can be much bigger than A, so “All C are A” is not forced.','“All A are B” can be reversed only as “Some B are A”, never as “All B are A”.','All dogs are animals → some animals are dogs (not all animals are dogs).']
  ],
  arrangements:[
    ['Five friends A, B, C, D and E sit in a row facing north. C is in the middle. A is to the immediate left of C. E is at the right end. B is not next to E. Who sits second from the right?',['D','B','A','E'],'Number seats 1–5 from the left. C = 3, A = 2, E = 5. B cannot be 4 (next to E), so B = 1 and D = 4. Second from the right is seat 4: D.','Fix the certain positions first (middle, ends), then place the people with negative clues.','Facing north, your left is the west side of the row.'],
    ['In a class, Ravi is 12th from the top and 18th from the bottom. How many students are in the class?',['29','30','28','31'],'Total = position from top + position from bottom − 1 = 12 + 18 − 1 = 29. Ravi is counted in both, so subtract him once.','Rank formula: total = left rank + right rank − 1.','5th from the left and 7th from the right → 11 people.'],
    ['Asha is taller than Bina but shorter than Chitra. Deepa is taller than Chitra. Who is the shortest?',['Bina','Asha','Chitra','Deepa'],'Order: Deepa > Chitra > Asha > Bina. Bina is the shortest.','Turn each sentence into “>” and line them up on one scale.','P > Q, R > P → R > P > Q.'],
    ['In a queue, Kiran is 7th from the front and Meena is 10th from the back. There are 4 people between them and Kiran is ahead of Meena. How many people are in the queue?',['21','20','22','19'],'Meena is 7 + 4 + 1 = 12th from the front. Total = 12 + 10 − 1 = 21.','Convert both people to the same end first, then use the rank formula.','A is 3rd from the front, 2 people between A and B → B is 6th from the front.'],
    ['P, Q, R, S and T sit in a row. Q is between P and R. S is at the left end. T is at the right end and next to R. What is the order from the left?',['S P Q R T','S R Q P T','S Q P R T','P S Q R T'],'S = 1 and T = 5. R is next to T, so R = 4. Q is between P and R, so Q = 3 and P = 2: S P Q R T.','Place the end people first. “Next to” clues then lock the neighbours.','“B is between A and C” means A-B-C or C-B-A.'],
    ['Five boxes J, K, L, M and N are stacked. L is at the bottom. M is directly above L. J is on top. N is not directly above M. Which box is in the middle?',['K','N','M','J'],'From the bottom: L = 1, M = 2, J = 5. N cannot be 3 (directly above M), so N = 4 and K = 3. The middle box is K.','Number positions from the bottom for stacks and fill the fixed ones first.','In a stack of 7, the middle is the 4th from either end.']
  ],
  sva:[
    ['The list of pending tasks ___ on the notice board.',['is','are','were','have been'],'The subject is “list” (singular). “of pending tasks” only describes it, so the verb is singular: is.','Cover the “of …” phrase and read the sentence again: “The list … is”.','The box of chocolates is on the table.'],
    ['Neither the manager nor the interns ___ attending the call.',['are','is','was','has'],'With either/or and neither/nor, the verb agrees with the nearer subject. “interns” is plural → are.','Look at the noun closest to the verb.','Neither the interns nor the manager is attending.'],
    ['Each of the candidates ___ given ten minutes.',['was','were','are','have been'],'“Each” is singular, whatever follows “of”. So: each … was.','Each, every, either, neither, everyone, somebody → singular verb.','Each of the rooms has a projector.'],
    ['Mathematics ___ my strongest subject.',['is','are','were','have'],'Subject names ending in -s (mathematics, physics, economics) are singular.','Also singular: news, measles, the United States.','Physics is tough but interesting.'],
    ['The team ___ announced its final decision.',['has','have','are','were'],'A collective noun acting as one unit is singular. The pronoun “its” confirms it: has.','Check the pronoun: “its” → singular verb; “their” (members acting separately) → plural.','The jury has reached its verdict.'],
    ['One of my friends ___ placed at an IT company.',['has been','have been','were','are'],'The subject is “one”, not “friends”. One … has been.','“One of the + plural noun” takes a singular verb.','One of the answers is wrong.'],
    ['Bread and butter ___ my usual breakfast.',['is','are','were','have'],'Two nouns that form one idea or dish are treated as a single unit: is.','Also: “Slow and steady wins the race.”','Rice and dal is a common lunch.'],
    ['A number of students ___ waiting outside the lab.',['are','is','was','has'],'“A number of” means “many” → plural verb. “The number of” refers to the count itself → singular.','A number of → are. The number of → is.','The number of students is 60.']
  ],
  tenses:[
    ['I ___ here since 2023.',['have lived','live','lived','am living'],'“Since + a point in time” connects the past to now, so use the present perfect: have lived.','since 2023, since Monday → present perfect. for two years → also present perfect when it continues now.','She has worked here for three years.'],
    ['By the time we reached the station, the train ___.',['had left','has left','left','leaves'],'Two past actions: the train leaving came first, so it takes the past perfect: had left.','“By the time + past” → the other action is usually past perfect.','When I logged in, the test had already started.'],
    ['If it rains tomorrow, we ___ the match.',['will postpone','would postpone','postponed','had postponed'],'A real, likely future condition uses the first conditional: if + present, will + base verb.','Don’t put “will” in the if-clause: “If it will rain” is wrong.','If you practise daily, you will improve.'],
    ['She ___ her project report yesterday.',['submitted','has submitted','submits','had been submit'],'“Yesterday” is a finished time, so use the simple past. Present perfect cannot take a finished time expression.','yesterday, last week, in 2022, ago → simple past.','I met him two days ago.'],
    ['Look! The server ___ again.',['is crashing','crashes','crashed','has crash'],'“Look!” points to something happening right now → present continuous.','now, look, listen, at the moment → present continuous.','Listen! Someone is knocking.'],
    ['He ___ for three hours when the power went off.',['had been coding','has been coding','was code','codes'],'A continuing activity up to a moment in the past uses the past perfect continuous.','Duration (for …) + a past interruption → had been + -ing.','They had been waiting for an hour when the bus arrived.'],
    ['If I ___ you, I would revise percentages first.',['were','was being','am','will be'],'An imaginary situation uses the second conditional. Formal English uses “were” for all subjects.','If + past (were), would + base verb.','If she were here, she would help.'],
    ['Water ___ at 100 °C at sea level.',['boils','is boiling','boiled','has boiled'],'Facts and universal truths use the simple present.','Scientific facts, habits, timetables → simple present.','The sun rises in the east.']
  ],
  articles:[
    ['She is ___ honest engineer.',['an','a','the','no article'],'Choose by sound, not spelling. “Honest” begins with a vowel sound (the h is silent) → an.','an hour, an honour, an MBA; a university, a European, a one-day event.','He is an heir to the business.'],
    ['He joined ___ university in Hyderabad.',['a','an','the','no article'],'“University” begins with a “yoo” (consonant) sound → a.','Say the word aloud: “yoo-niversity” → a.','It was a useful session.'],
    ['___ sun rises in the east.',['The','A','An','no article'],'There is only one sun, so it is specific and unique → the.','Unique things take “the”: the sun, the moon, the internet, the earth.','The moon looked bright last night.'],
    ['I need ___ hour to finish the mock test.',['an','a','the','no article'],'“Hour” starts with a vowel sound (silent h) → an.','Silent h words: hour, honest, honour, heir.','It took an hour and a half.'],
    ['He is ___ best coder in our batch.',['the','a','an','no article'],'Superlatives (best, fastest, most) refer to one specific person → the.','Superlative → the: the best, the tallest, the most efficient.','This is the fastest algorithm we tried.'],
    ['She plays ___ guitar beautifully.',['the','a','an','no article'],'Musical instruments take “the” when talking about playing them.','play the piano / the violin / the flute; but play cricket (no article for sports).','He plays the keyboard in the college band.'],
    ['We had ___ lunch at the canteen.',['no article','a','an','the'],'General meals (breakfast, lunch, dinner) normally take no article.','Add an article only when a meal is described: “a quick lunch”, “the lunch you cooked”.','Let’s meet after dinner.'],
    ['It was ___ one-day workshop.',['a','an','the','no article'],'“One” begins with a “w” sound, which is a consonant sound → a.','a one-time password, a once-a-year event.','It is a one-way street.']
  ],
  prepositions:[
    ['The interview is ___ Monday.',['on','in','at','by'],'Days and dates take “on”.','at + time, on + day/date, in + month/year/season.','The results come out on 15 March.'],
    ['The drive starts ___ 9 a.m.',['at','on','in','by'],'Exact clock times take “at”.','at 9 a.m., at noon, at night.','The call is at 4:30 p.m.'],
    ['She was born ___ 2004.',['in','on','at','by'],'Years, months and seasons take “in”.','in 2004, in June, in summer.','The fest happens in February.'],
    ['He is good ___ solving puzzles.',['at','in','on','with'],'The fixed phrase is “good at” (a skill).','good at, interested in, depend on, capable of, afraid of.','She is excellent at public speaking.'],
    ['I have been waiting ___ two hours.',['for','since','from','by'],'“For” goes with a length of time; “since” with a starting point.','for two hours / for a week; since 2 p.m. / since Monday.','He has known her since school.'],
    ['Please submit the form ___ Friday.',['by','until','at','in'],'“By” means “no later than” — a deadline.','by = deadline; until = continuing up to that time.','Stay until 6 p.m., but finish by 5 p.m.'],
    ['She is interested ___ data science.',['in','on','at','for'],'The fixed phrase is “interested in”.','Learn prepositions with their adjectives as one unit.','He is keen on robotics.'],
    ['The answer depends ___ the input.',['on','of','from','at'],'“Depend” always takes “on” (or “upon”).','depend on, rely on, insist on, focus on.','Success depends on regular practice.']
  ],
  synonyms:[
    ['Choose the word closest in meaning to ABUNDANT.',['plentiful','scarce','ordinary','hidden'],'Abundant means existing in large amounts — plentiful. Scarce is its opposite.','Put the word in a sentence first: “The region has abundant rainfall.”','Water was abundant after the monsoon.'],
    ['Choose the word closest in meaning to DILIGENT.',['hard-working','careless','clever','quiet'],'Diligent means showing steady, careful effort — hard-working.','Eliminate opposites first (careless), then words that are only loosely related (clever).','A diligent student revises every day.'],
    ['Choose the word closest in meaning to CANDID.',['frank','secretive','careful','rude'],'Candid means open and honest — frank. It is not rude; candid can be polite.','Watch for “near-miss” options that share a feeling but not the meaning.','She gave a candid review of my resume.'],
    ['Choose the word closest in meaning to MITIGATE.',['lessen','worsen','ignore','measure'],'Mitigate means to make something less severe — lessen.','Mitigate a risk = reduce its impact.','Backups mitigate the risk of data loss.'],
    ['Choose the word closest in meaning to LUCID.',['clear','confusing','lazy','bright-coloured'],'Lucid means easy to understand — clear. It comes from Latin “lux” (light).','Root clue: luc/lux = light → clear, bright (in meaning, not colour).','His explanation of recursion was lucid.'],
    ['Choose the word closest in meaning to FRUGAL.',['thrifty','wasteful','generous','poor'],'Frugal means careful with money — thrifty. It does not mean poor.','Frugal describes a habit, not how much money someone has.','A frugal student saves part of every stipend.'],
    ['Choose the word closest in meaning to RESILIENT.',['quick to recover','fragile','stubborn','rigid'],'Resilient means able to recover quickly from difficulty.','Think of a rubber ball bouncing back.','Resilient systems keep working after a server fails.'],
    ['Choose the word closest in meaning to PRAGMATIC.',['practical','idealistic','careless','dramatic'],'Pragmatic means dealing with things sensibly and realistically — practical.','Pragmatic is the opposite of idealistic.','We took a pragmatic approach and shipped the simpler version.']
  ],
  antonyms:[
    ['Choose the word most opposite in meaning to OBSCURE.',['clear','hidden','vague','dark'],'Obscure means unclear or hidden, so its opposite is clear. Hidden and vague are synonyms.','First decide the word’s meaning, then cross out every synonym.','The error message was obscure; the fix made it clear.'],
    ['Choose the word most opposite in meaning to AMPLE.',['insufficient','enough','large','wide'],'Ample means more than enough. The opposite is insufficient.','Antonym questions often include a synonym (enough) as a trap.','We had ample time; last year it was insufficient.'],
    ['Choose the word most opposite in meaning to HOSTILE.',['friendly','angry','aggressive','cold'],'Hostile means unfriendly or aggressive; the opposite is friendly.','Two options with the same meaning (angry, aggressive) can both be eliminated.','The crowd was friendly, not hostile.'],
    ['Choose the word most opposite in meaning to TRANSPARENT.',['opaque','clear','honest','thin'],'Transparent means see-through; opaque means light cannot pass through.','Learn pairs: transparent ↔ opaque, verbose ↔ concise, scarce ↔ abundant.','Frosted glass is translucent; a wall is opaque.'],
    ['Choose the word most opposite in meaning to EXPAND.',['contract','extend','grow','spread'],'Expand means to become larger; contract means to become smaller.','Here “contract” is a verb (con-TRACT), not the noun “contract”.','Metals expand when heated and contract when cooled.'],
    ['Choose the word most opposite in meaning to OPTIMISTIC.',['pessimistic','hopeful','cheerful','confident'],'Optimistic means expecting good outcomes; pessimistic means expecting bad ones.','Prefix clue: optim- (best) vs pessim- (worst).','She stayed optimistic despite two rejections.'],
    ['Choose the word most opposite in meaning to TEMPORARY.',['permanent','brief','passing','short'],'Temporary means lasting a short time; permanent means lasting indefinitely.','Three options mean “short-lived” — the odd one is the antonym.','A temporary fix became a permanent solution.'],
    ['Choose the word most opposite in meaning to ACCEPT.',['reject','receive','allow','agree'],'Accept means to take or agree to; reject means to refuse.','Don’t confuse accept (receive) with except (excluding).','He accepted one offer and rejected the other.']
  ],
  confusables:[
    ['The new policy will ___ all interns.',['affect','effect','effects','affection'],'Affect is usually a verb (to influence). Effect is usually a noun (a result).','Remember RAVEN: Remember, Affect = Verb, Effect = Noun.','The policy had a positive effect on attendance.'],
    ['The manager paid her a ___ for the clear demo.',['compliment','complement','complimentary','complementary'],'A compliment is praise. A complement completes something.','compLIment → I like what you did; compLEment → compLEtes.','The sauce complements the dish.'],
    ['He could not ___ the result calmly.',['accept','except','expect','excess'],'Accept means to receive or agree to. Except means “excluding”.','accept = take; except = leave out; expect = think will happen.','Everyone came except Ravi.'],
    ['Don’t ___ your admit card.',['lose','loose','loss','lost'],'Lose (one o) is a verb: to misplace. Loose (two o’s) means not tight.','“Loose” has room for an extra o — it is not tight.','The screw is loose.'],
    ['This laptop is lighter ___ my old one.',['than','then','that','as'],'Than is used for comparisons. Then refers to time or sequence.','compare → than; time → then.','First compile, then run.'],
    ['___ going to present first?',['Who’s','Whose','Who','Whom'],'Who’s = who is. Whose shows possession.','Expand the contraction: “Who is going …” makes sense.','Whose laptop is this?'],
    ['The college ___ approved the fest budget.',['principal','principle','principles','principally'],'Principal means the head of a school (or “main”). Principle means a rule or belief.','The princiPAL is your PAL; a principLE is a ruLE.','Honesty is a core principle.'],
    ['My mentor’s ___ helped me crack the interview.',['advice','advise','advised','advisor'],'Advice (with c) is a noun. Advise (with s) is a verb.','Use the noun after “my mentor’s”: advice.','She advised me to revise SQL.']
  ],
  correction:[
    ['Choose the correct sentence.',['He completed the task yesterday.','He has completed the task yesterday.','He completes the task yesterday.','He have completed the task yesterday.'],'“Yesterday” is a finished time, so the simple past (completed) is required. The present perfect cannot take a finished time marker.','Spot the time word first — it often decides the tense.','I visited Chennai last year.'],
    ['Choose the correct sentence.',['She is senior to me by two years.','She is senior than me by two years.','She is more senior than me two years.','She is senior from me by two years.'],'Latin comparatives (senior, junior, superior, inferior, prior) take “to”, not “than”.','senior to, junior to, superior to, prior to, prefer … to.','This plan is superior to the old one.'],
    ['Choose the correct sentence.',['I look forward to meeting you.','I look forward to meet you.','I am looking forward to meet you.','I look forward for meeting you.'],'In “look forward to”, “to” is a preposition, so it is followed by the -ing form: meeting.','Same pattern: used to (= accustomed to) doing, committed to doing, object to doing.','She is committed to improving her speed.'],
    ['Choose the correct sentence.',['He suggested that we take a break.','He suggested us to take a break.','He suggested to take us a break.','He suggested we to take a break.'],'“Suggest” is not followed by object + to-infinitive. Use “suggest that + subject + verb” or “suggest + -ing”.','suggest that we go / suggest going — never “suggest us to go”.','She recommended that he revise SQL.'],
    ['Choose the correct sentence.',['Despite the rain, the match continued.','Despite of the rain, the match continued.','In spite the rain, the match continued.','Despite of rain, match continued.'],'Use “despite” or “in spite of”, never “despite of”.','despite = in spite of. Count the words: 1 or 3.','In spite of the delay, we finished on time.'],
    ['Choose the correct sentence.',['Hardly had I reached when it started raining.','Hardly I had reached when it started raining.','Hardly had I reached than it started raining.','Hardly I reached when it started raining.'],'“Hardly” at the start needs inversion (had I) and pairs with “when”, not “than”.','Hardly/Scarcely … when; No sooner … than.','No sooner had he left than the phone rang.'],
    ['Choose the correct sentence.',['She discussed the plan with her team.','She discussed about the plan with her team.','She discussed on the plan with her team.','She discussed regarding the plan with her team.'],'“Discuss” already means “talk about”, so it takes a direct object without “about”.','No preposition after: discuss, attend, enter, reach, approach.','We reached the venue early.'],
    ['Choose the correct sentence.',['Neither of the answers is correct.','Neither of the answers are correct.','Neither of the answer is correct.','Neither answers is correct.'],'“Neither of + plural noun” takes a singular verb in formal English: is.','Neither of / either of / each of + plural noun + singular verb.','Either of the dates is fine.']
  ],
  context:[
    ['The new algorithm is so ___ that it finishes in half the time.',['efficient','sufficient','deficient','proficient'],'Efficient means getting results with less time or effort — exactly what “half the time” describes.','Read the clue words around the blank (“half the time”) before looking at the options.','An efficient query scans fewer rows.'],
    ['Her explanation was so ___ that even beginners understood it.',['lucid','ambiguous','verbose','obscure'],'“Even beginners understood it” signals clarity → lucid.','“So … that” sentences: the second half explains the blank.','The manual is lucid and well organised.'],
    ['The company plans to ___ its operations to Pune next year.',['expand','expend','expose','expire'],'Expand means to grow or extend. Expend means to spend (energy or money).','expand = grow; expend = use up.','We expended a lot of effort to expand the user base.'],
    ['We must ___ the risks before launching the product.',['assess','access','excess','assist'],'Assess means to evaluate. Access means to reach or enter.','assess = judge the value of; access = get into.','You need a password to access the portal.'],
    ['His ___ attitude helped the team stay calm under pressure.',['composed','agitated','reckless','indifferent'],'“Stay calm under pressure” calls for a calm word → composed.','Match the tone: a positive outcome needs a positive word.','She remained composed during the HR round.'],
    ['The results were ___; we need more data to decide.',['inconclusive','decisive','conclusive','obvious'],'“Need more data to decide” means the results did not settle the question → inconclusive.','Contrast clues (“; we need more data”) point to the negative form.','The test was inconclusive, so they ran it again.'],
    ['Regular practice will ___ your speed in aptitude tests.',['enhance','diminish','hinder','impede'],'Practice improves speed → enhance (increase or improve).','Three options mean “slow down” — the odd one fits a positive cause.','Good sleep enhances memory.'],
    ['The manager gave a ___ reply: just “Approved.”',['terse','lengthy','verbose','detailed'],'One word is very short and to the point → terse.','The example after the colon defines the blank.','His terse email simply said “Noted.”']
  ]
};
// Sentence building with tiles: [sentence, distractor tile, why, tip]
const skBuild=[
  ['She has been working here since 2022','for','“Since” takes a starting point (2022). “For” would need a duration, such as “for three years”.','Pick “since” for a point in time and “for” for a length of time.'],
  ['Could you please share the meeting link','sharing','After a modal verb (could) use the base form: share.','Modal verbs (can, could, should, will, would, may, might, must) + base verb.'],
  ['I look forward to hearing from you','hear','“Look forward to” is followed by the -ing form because “to” is a preposition here.','Formal emails often end with this exact phrase — memorise it.'],
  ['The results will be announced on Monday','in','Days take “on”: on Monday. “In” is used for months and years.','at + time, on + day, in + month or year.'],
  ['Neither of the solutions is correct','are','“Neither of + plural noun” takes a singular verb (is) in formal English.','Treat neither, either and each as “not one” or “one”.'],
  ['He is better at logic than at grammar','then','Comparisons use “than”. “Then” is about time or order.','better than, faster than, rather than.'],
  ['We discussed the plan with our mentor','about','“Discuss” takes a direct object. “Discussed about” is a common error.','Same for: attend the meeting, reach the office, enter the room.'],
  ['If I were you I would apply today','was','Imaginary situations use “were” for every subject in formal English (the subjunctive).','If + were …, would + base verb.']
];
const skJumbles=[
  ['Ravi wanted to crack his first placement test.','He first took a mock test to find his weak areas.','The report showed that percentages and time and work needed attention.','So he practised those two topics every morning for a month.'],
  ['Cloud computing lets companies rent computing power instead of buying servers.','This means a startup can launch without large upfront costs.','However, it must monitor its usage carefully.','Otherwise, the monthly bill can grow faster than its revenue.'],
  ['Python was created by Guido van Rossum.','He released the first version in 1991.','Its clear syntax made it popular with beginners.','Today it is widely used in data science and AI.'],
  ['Good sleep improves memory.','During deep sleep, the brain organises what it learned that day.','That is why students who sleep well often recall formulas faster.','So avoid studying all night before an exam.']
];
const skPassages=[
  ['Many first-year engineers believe that speed is the key to aptitude tests. In practice, accuracy matters more in the early weeks. A student who solves ten questions correctly in fifteen minutes is usually better placed than one who attempts twenty and gets half of them wrong, because many placement tests use negative marking or sectional cut-offs. Speed grows naturally once methods become familiar. The best plan is to learn one method well, solve a handful of problems slowly, note every mistake, and only then add a timer.',[
    ['What does the author consider most important in the early weeks?',['Accuracy','Speed','Attempting every question','Sectional cut-offs'],'The second sentence says “accuracy matters more in the early weeks”.','Main-idea questions are usually answered in the first two or last two sentences.'],
    ['Why is the student with ten correct answers better placed?',['Wrong answers can be penalised by negative marking or cut-offs','They attempted fewer questions','They used a timer','Speed does not matter at all'],'The passage gives the reason directly: “because many placement tests use negative marking or sectional cut-offs”.','Look for “because”, “so” and “therefore” — they mark the reason.'],
    ['According to the passage, when should a timer be added?',['After the method is familiar and mistakes are noted','On the first day','Never','Only in the final mock'],'The last sentence says to learn the method, solve slowly, note mistakes “and only then add a timer”.','Sequence words (first, then, only then) answer “when” questions.'],
    ['The word “familiar” in the passage is closest in meaning to:',['well known','strange','difficult','rapid'],'Methods become familiar = well known through practice.','Replace the word with each option and check the sentence still makes sense.']]],
  ['When an interviewer asks about a project, they are rarely testing whether you remember every line of code. They want to see how you think: why you chose a particular approach, what went wrong, and what you would change. Candidates who say “we did everything” often sound less convincing than those who clearly describe their own contribution. A useful structure is to describe the situation, the task you owned, the action you took and the result you measured.',[
    ['What is the main idea of the passage?',['Interviewers want to understand your reasoning and your own contribution','Interviewers test whether you remember the code','Group projects should be avoided','Results do not matter in interviews'],'The passage says interviewers want to “see how you think” and prefer candidates who describe “their own contribution”.','The main idea covers the whole passage, not one detail.'],
    ['Which answer would the author most likely prefer?',['I chose a hash map to cut lookup time and measured a 40% speed-up.','We did everything together as a team.','I remember all of the code.','The project was assigned by our professor.'],'It explains a choice (why), an action (what I did) and a measured result — everything the passage recommends.','Apply the passage’s advice to the options; the best one follows all of it.'],
    ['The four-part structure in the last sentence is commonly called:',['STAR','SWOT','KISS','DRY'],'Situation, Task, Action, Result → STAR.','Turn listed steps into their initials when an acronym is asked.'],
    ['“Convincing” in the passage most nearly means:',['persuasive','confusing','lengthy','nervous'],'Less convincing = less persuasive; the contrast is with candidates who clearly describe their work.','Use the contrast in the sentence to confirm the meaning.']]]
];

function skBankItem(r,[prompt,options,why,tip,example],topic){
  const picked=skText(r,options[0],options.slice(1));
  return {kind:'choice',topic,prompt,...picked,steps:[why],tip,example};
}
function skBankLesson(bank,topic){
  return (r)=>skShuffle(r,bank).map(item=>skBankItem(r,item,topic));
}

/* ---------- Course map ---------- */
const skQuant=(id,title,gen,rule)=>({id:'q-'+id,title,rule,gen:quantGen[gen]});
const skLogic=(id,title,gen,rule)=>({id:'l-'+id,title,rule,gen:logicGen[gen]});
export const skillCourses=[
  {key:'quant',title:'Quantitative aptitude',blurb:'Numbers, money, ratios, speed and chance.',units:[
    {title:'Number sense',lessons:[
      skQuant('percent','Percentages','percent','x% of N = N × x ÷ 100. Build any percentage from 10%, 5% and 1%.'),
      skQuant('change','Percentage change','change','Percentage change = change ÷ original × 100.'),
      skQuant('hcf','HCF and LCM','hcf','HCF × LCM = product of the two numbers.'),
      skQuant('remainder','Divisibility and remainders','remainder','4 → last two digits, 8 → last three, 9 → digit sum, 11 → alternating sum.')]},
    {title:'Money maths',lessons:[
      skQuant('profit','Profit and loss','profit','Profit% and loss% are calculated on the cost price.'),
      skQuant('discount','Discounts','discount','Discount is on the marked price. Successive a% and b% = a + b − ab/100.'),
      skQuant('simple','Simple interest','simple','SI = P × R × T ÷ 100.'),
      skQuant('compound','Compound interest','compound','A = P(1 + R/100)^T. For 2 years, CI − SI = P(R/100)².')]},
    {title:'Ratios and averages',lessons:[
      skQuant('ratio','Ratio and proportion','ratio','Find the value of one part first.'),
      skQuant('average','Averages','average','Sum = average × count.'),
      skQuant('mixture','Mixtures and alligation','mixture','Cheaper : dearer = (dearer − mean) : (mean − cheaper).'),
      skQuant('ages','Problems on ages','ages','Let ages be ax and bx; both increase by the same years.')]},
    {title:'Speed and work',lessons:[
      skQuant('speed','Speed, distance and time','speed','D = S × T. km/h × 5/18 = m/s. Equal distances: 2xy/(x + y).'),
      skQuant('trains','Trains','trains','Pole: own length. Platform: add lengths. Opposite directions: add speeds.'),
      skQuant('work','Time and work','work','Add work rates (1/a + 1/b), never days.')]},
    {title:'Counting and chance',lessons:[
      skQuant('counting','Permutations and combinations','counting','Order matters → nPr. Order doesn’t → nCr.'),
      skQuant('probability','Probability','probability','P = favourable ÷ total. “At least one” = 1 − P(none).')]}
  ]},
  {key:'logic',title:'Logical reasoning',blurb:'Patterns, codes, directions, relations and arrangements.',units:[
    {title:'Patterns',lessons:[
      skLogic('series','Number series','series','Check differences, then ratios, squares/cubes, then alternate positions.'),
      skLogic('letters','Letter series','letters','Convert letters to positions. EJOTY = 5, 10, 15, 20, 25.'),
      skLogic('odd','Odd one out','oddOne','Find the property three items share.')]},
    {title:'Codes and directions',lessons:[
      skLogic('coding','Coding–decoding','coding','Find the shift between matching letters and apply it.'),
      skLogic('direction','Direction sense','direction','Right = clockwise. Track (x, y) and use Pythagoras.'),
      {id:'l-blood',title:'Blood relations',rule:'Simplify phrases from the far end and draw a family tree.',items:skBankLesson(skBanks.bloodRelations,'Blood relations')}]},
    {title:'Logic and arrangements',lessons:[
      {id:'l-syllogism',title:'Syllogisms',rule:'A conclusion follows only if it holds in every Venn diagram.',items:skBankLesson(skBanks.syllogisms,'Syllogisms')},
      {id:'l-seating',title:'Seating and ranking',rule:'Place fixed positions first; total = rank from one end + rank from the other − 1.',items:skBankLesson(skBanks.arrangements,'Seating and ranking')},
      skLogic('clock','Clocks','clock','θ = |30H − 5.5M|; take 360 − θ if it is above 180.'),
      skLogic('calendar','Calendars','calendar','Only odd days (remainder after dividing by 7) matter.')]}
  ]},
  {key:'english',title:'English',blurb:'Grammar, vocabulary, sentences and reading.',units:[
    {title:'Grammar core',lessons:[
      {id:'e-sva',title:'Subject–verb agreement',rule:'The verb agrees with the true subject, not the nearest noun.',items:skBankLesson(skBanks.sva,'Subject–verb agreement')},
      {id:'e-tenses',title:'Tenses',rule:'Time words decide the tense: since/for, yesterday, by the time, if.',items:skBankLesson(skBanks.tenses,'Tenses')},
      {id:'e-articles',title:'Articles',rule:'a/an by sound; the for specific or unique things.',items:skBankLesson(skBanks.articles,'Articles')},
      {id:'e-prepositions',title:'Prepositions',rule:'at + time, on + day, in + month/year; learn fixed pairs.',items:skBankLesson(skBanks.prepositions,'Prepositions')}]},
    {title:'Vocabulary',lessons:[
      {id:'e-synonyms',title:'Synonyms',rule:'Use the word in a sentence, then pick the closest meaning.',items:skBankLesson(skBanks.synonyms,'Synonyms')},
      {id:'e-antonyms',title:'Antonyms',rule:'Cross out every synonym first; the opposite remains.',items:skBankLesson(skBanks.antonyms,'Antonyms')},
      {id:'e-confusables',title:'Commonly confused words',rule:'affect/effect, than/then, lose/loose, principal/principle.',items:skBankLesson(skBanks.confusables,'Confused words')},
      {id:'e-context',title:'Words in context',rule:'The clue to the blank is in the rest of the sentence.',items:skBankLesson(skBanks.context,'Words in context')}]},
    {title:'Sentences and reading',lessons:[
      {id:'e-build',title:'Build the sentence',rule:'Tap the words in order. One tile is a trap.',items:r=>skShuffle(r,skBuild).map(([sentence,trap,why,tip])=>{
        const words=sentence.split(' ');
        return {kind:'order',topic:'Sentence building',prompt:'Build a correct sentence.',tiles:skShuffle(r,[...words,trap]),answerTiles:words,answer:sentence+'.',steps:[why,'Correct sentence: '+sentence+'.'],tip,example:'Trap tile “'+trap+'” — read the whole sentence aloud before you check.'};})},
      {id:'e-correction',title:'Sentence correction',rule:'Find the time word, the true subject and fixed phrases.',items:skBankLesson(skBanks.correction,'Sentence correction')},
      {id:'e-jumbles',title:'Para jumbles',rule:'Opening sentence introduces the topic; pronouns and “so/however” come later.',items:r=>skShuffle(r,skJumbles).map(sentences=>({kind:'order',topic:'Para jumbles',prompt:'Arrange the sentences into a logical paragraph.',tiles:skShuffle(r,sentences),answerTiles:sentences,answer:sentences.join(' '),
        steps:['Opening: “'+sentences[0]+'” introduces the subject without referring back to anything.','Linking words and pronouns (He, This, However, So, Its) show which sentence follows which.','Correct order: '+sentences.map((s,i)=>(i+1)+'. '+s).join(' ')],
        tip:'Find the opener (no pronoun pointing back), then pair sentences using pronouns and connectors. The conclusion often starts with So, Therefore or Today.',example:'“However” always follows a sentence it contrasts with, so it can never be first.'}))},
      {id:'e-reading',title:'Reading comprehension',rule:'Read the questions first, then scan the passage for evidence.',items:r=>skShuffle(r,skPassages.flatMap(([passage,qs])=>qs.map(([prompt,options,why,tip])=>({...skBankItem(r,[prompt,options,why,tip,'Underline the sentence that proves your answer before choosing.'],'Reading comprehension'),context:passage}))))}]}
  ]}
];
export const skillLessons=Object.fromEntries(skillCourses.flatMap(c=>c.units.flatMap((u,ui)=>u.lessons.map((l,li)=>[l.id,{...l,course:c.key,unit:ui,index:li}]))));
export const skillOrder=skillCourses.map(c=>[c.key,c.units.flatMap(u=>u.lessons.map(l=>l.id))]);
export const skillMaxLevel=3;

// Eight questions per lesson. The seed includes the date so numbers change daily.
export function skillQuestions(id,seed,level=1){
  const lesson=skillLessons[id];
  if(!lesson)return [];
  const r=skRandom(id+'|'+seed+'|'+level);
  const lv=Math.min(3,Math.max(1,level));
  const list=lesson.items?lesson.items(r).slice(0,8):Array.from({length:8},(_,i)=>lesson.gen(r,i<3?Math.max(1,lv-1):lv));
  return list.map((q,i)=>({...q,id:id+'#'+i,lesson:id,rule:lesson.rule}));
}
export function skillUnlocked(skills,course){
  const ids=Object.fromEntries(skillOrder)[course]||[];
  const open=new Set();
  for(const id of ids){open.add(id);if(!(skills[id]?.level>0))break;}
  return open;
}
// One mixed daily challenge across every course, using lessons the learner has opened.
export function skillDaily(date,skills){
  const r=skRandom('daily|'+date);
  const pool=skillOrder.flatMap(([course])=>[...skillUnlocked(skills,course)]);
  const picks=skShuffle(r,pool).slice(0,10);
  while(picks.length<10)picks.push(pool[picks.length%pool.length]);
  return picks.map((id,i)=>{const q=skillQuestions(id,date+'|d'+i,Math.max(1,skills[id]?.level||1))[i%8];return {...q,id:'daily#'+i};});
}
// Idempotent rewards: 10 XP per lesson level reached and 10 XP per finished daily challenge date.
export function skillXP(skills){
  return Object.entries(skills||{}).reduce((sum,[id,v])=>sum+(id.startsWith('daily-')?(v?.done?10:0):10*Math.min(skillMaxLevel,v?.level||0)),0);
}
export function skillCheck(q,response){
  if(q.kind==='order')return Array.isArray(response)&&response.length===q.answerTiles.length&&response.every((w,i)=>w===q.answerTiles[i]);
  return response===q.answer;
}
