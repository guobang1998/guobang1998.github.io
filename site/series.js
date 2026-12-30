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
