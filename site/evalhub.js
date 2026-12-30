const samples=[ [ [10000,6000],0,10,true],[ [16000],0,10,true],[ [10000],6000,null,true],[ [16000],0,9,true],[ [16000],0,null,true],[ [16000],0,10,false]];
let current=0;const by=id=>document.getElementById(id);function show(id,val,css){by(id).textContent=val;by(id).className=css||''}
function render(){let [refunds,balance,stock,local]=samples[current],amount=refunds.reduce((s,r)=>s+r,0),paid=10000+6000,ok=amount===paid&&balance===0,known=local&&stock!==null,restored=known&&stock===10;
document.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.n===current)));
show('lines',refunds.map(r=>r/100).join(' ＋ ')+' 元');show('net',balance/100+' 元');show('stock',!local?'上轮为 10':stock===null?'未采集':'本轮为 '+stock);
show('money',ok?'通过':'失败 · 少退 '+(paid-amount)/100+' 元',ok?'g':'w');show('goods',!known?'缺证':restored?'通过':'失败 · 仍为 9',!known?'a':restored?'g':'w');show('overall',ok&&restored?'这两项通过':!ok&&!known?'未通过，另有缺证':!known?'待补证，不能通过':'未通过',ok&&restored?'g':'w');
show('tip',!local?'库存数字对了，运行编号不对。换成同一订单也不能跨轮借证。':!ok?'金额已有反证，先查少退；库存另补采。不能用一条失败盖掉另一条缺证。':!known?'少的是凭证，不一定是商品。先查本轮库存记录，不要再取消一次。':!restored?'已经采到有效的 9，和预期 10 不同。这次有依据说库存检查失败。':refunds.length===1?'钱合在一起退了。若约定只看总额和净收，不能凭笔数判错。':'分笔退款符合原规则。但只用这组样本，发现不了有人悄悄加了笔数限制。');
by('wrong').hidden=!by('bad').checked;by('wrong').textContent=ok&&refunds.length!==2?'反例：加上笔数条件后，退款项被误判失败。变的是判卷标准，不是退款事实。':ok?'错误规则也给了通过。试试「合并成一笔」，才能区分两套逻辑。':'原本金额就不够，两套逻辑都会拒绝。换成「合并成一笔」看差异。'}
document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{current=Number(b.dataset.n);render()});by('bad').onchange=render;render();

document.querySelectorAll('.evalhub figure').forEach(figure=>{
  const drawing=figure.querySelector('.drawing')
  const button=figure.querySelector('.zoom')
  button.onclick=()=>{
    const expanded=drawing.classList.toggle('expanded')
    button.setAttribute('aria-pressed',String(expanded))
    button.textContent=expanded?'还原图示 －':'放大图示 ＋'
    drawing.scrollLeft=0
    drawing.scrollIntoView({block:'center'})
  }
  drawing.querySelector('svg').onclick=()=>button.click()
})
