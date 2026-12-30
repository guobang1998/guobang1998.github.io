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

// 仅补发已放大图的单指还原。第二指可能落在按钮外，按住时也可能用键盘切换。
document.querySelectorAll('figure button.zoom, figure .zoom button').forEach(button=>{
  const expanded=()=>button.matches('[aria-expanded=true],[aria-pressed=true]')
  let start
  const invalidate=()=>{if(start)start.stale=true}
  const changes=new MutationObserver(invalidate)
  const clear=()=>{
    document.removeEventListener('touchstart',invalidate,true)
    changes.disconnect()
    start=null
  }
  button.addEventListener('touchstart',e=>{
    if(e.touches.length!==1 || !expanded())return
    start={id:e.touches[0].identifier,time:e.timeStamp}
    document.addEventListener('touchstart',invalidate,{capture:true,passive:true})
    changes.observe(button,{attributeFilter:['aria-expanded','aria-pressed']})
  },{passive:true})
  button.addEventListener('touchmove',()=>{if(start)start.moved=true},{passive:true})
  button.addEventListener('touchcancel',clear)
  button.addEventListener('touchend',e=>{
    if(!start)return
    const point=Array.from(e.changedTouches).find(t=>t.identifier===start.id)
    if(!point)return
    const stale=start.stale || changes.takeRecords().length || !expanded() || e.touches.length
    const tap=!start.moved && e.timeStamp-start.time<500
    clear()
    if(!e.cancelable || e.defaultPrevented)return
    // 失效的还原手势也不能再由兼容点击反向放大。
    if(stale){e.preventDefault();return}
    if(!tap || !button.contains(document.elementFromPoint(point.clientX,point.clientY)))return
    e.preventDefault()
    button.click()
  },{passive:false})
})
