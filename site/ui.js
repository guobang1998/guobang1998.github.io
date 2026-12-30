const $ = q => document.querySelector(q)
$('#theme').onclick = () => {
  const root = document.documentElement
  root.dataset.theme = root.dataset.theme==='dark'?'light':'dark'
  localStorage.setItem('theme',root.dataset.theme)
}
const states = ['偏好进入请求，周报出现「回查箱」。','没有保存偏好，周报使用普通栏目。','召回后漏了注入，周报缺少「回查箱」。']
document.querySelectorAll('.switches button').forEach((button,i,buttons)=>{
  button.onclick = () => {
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
    $('.lab').dataset.run=i
    $('figcaption span').textContent=states[i]
  }
})
document.querySelectorAll('.copy,.copyNote').forEach(button=>{
  const label=button.textContent
  button.onclick=async()=>{
    const value=button.classList.contains('copy')?location.origin+location.pathname:$('blockquote').innerText
    try{
      await navigator.clipboard.writeText(value)
      button.textContent='已复制'
      setTimeout(()=>button.textContent=label,1700)
    }catch{ window.prompt('请手动复制',value) }
  }
})
const modal=$('dialog'), field=$('.find input'), results=$('#results')
let pages
function showResults(){
  const q=field.value.trim().toLowerCase()
  results.replaceChildren()
  const rank=p=>Number(!p.title.toLowerCase().includes(q))*2+Number(!p.slug.startsWith('posts/'))
  for(const {title,slug,content} of pages.toSorted((a,b)=>rank(a)-rank(b))){
    const at=content.toLowerCase().indexOf(q)
    if(at<0&&!title.toLowerCase().includes(q))continue
    const link=document.createElement('a'), excerpt=document.createElement('p')
    link.href=slug==='index'?'/':'/'+slug
    link.textContent=title
    const start=Math.max(0,at-25)
    excerpt.textContent=(start?'…':'')+content.slice(start,start+85)+'…'
    link.append(excerpt)
    results.append(link)
  }
  if(!results.childElementCount)results.textContent='没有匹配内容，请换个词试试。'
}
$('#search').onclick=async()=>{
  modal.showModal()
  field.select()
  try{
    pages??=Object.values(await (await fetch('/static/contentIndex.json')).json())
    showResults()
  }catch{results.textContent='无法读取索引，请稍后重试。'}
}
field.oninput=()=>pages&&showResults()
field.onkeydown=e=>{if(e.key==='Enter')results.firstElementChild?.click()}
$('.find button').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
document.addEventListener('keydown',e=>{
  if(!modal.open&&(e.key==='/'||(e.key==='k'&&(e.ctrlKey||e.metaKey)))){
    e.preventDefault()
    $('#search').click()
  }
})
window.addEventListener('pagehide',()=>modal.close())
window.addEventListener('pageshow',()=>{if(localStorage.theme)document.documentElement.dataset.theme=localStorage.theme})
