/* TeX conversion for the site's stored plain-text question bank. KaTeX typesets the
   complete expression, including all radicals, fractions and repeating bars. */
(function(){
  'use strict';
  const digit=String.raw`(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?`;
  const repeating=String.raw`(?:\d+(?:\.\d*)?)?\\overline\{\d+\}`;
  const num=String.raw`(?:${repeating}|${digit})(?:…|\.\.\.)?`;
  const base=String.raw`(?:√\s*(?:${digit}|\([^()]+\))|${num}(?:\s*\/\s*[−-]?${digit})?(?:π(?:[xr])?|[xr])?|π(?:[xr])?|[xr])`;
  const atom=String.raw`[−-]?${base}(?:\^(?:\{[−-]?\d+\}|[−-]?\d+)|[²³])?(?:%)?`;
  const expr=new RegExp(String.raw`(?<![\p{L}\d.])${atom}(?:\s*(?:×|÷|[+=<>≤≥≈≠−-])\s*${atom})*(?![\p{L}\d]|\.\d)`,'gu');
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const toTeX=s=>s
    .replace(/−/g,'-')
    .replace(/√\s*(\d+(?:\.\d+)?|\([^()]+\))/g,(_,x)=>'\\sqrt{'+x.replace(/^\(|\)$/g,'')+'}')
    .replace(/(\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)/g,'\\frac{$1}{$2}')
    .replace(/\^(-?\d+)/g,'^{$1}')
    .replace(/²/g,'^{2}').replace(/³/g,'^{3}')
    .replace(/π/g,'\\pi ').replace(/×/g,'\\times ').replace(/÷/g,'\\div ')
    .replace(/≤/g,'\\leq ').replace(/≥/g,'\\geq ').replace(/≈/g,'\\approx ').replace(/≠/g,'\\ne ')
    .replace(/…|\.\.\./g,'\\ldots ').replace(/%/g,'\\%')
    .replace(/,/g,'{,}');
  const cache=new Map();
  const render=source=>{
    let tex=toTeX(source);
    if(!cache.has(tex)){
      const html=katex.renderToString(tex,{throwOnError:true,strict:'ignore',output:'htmlAndMathml',displayMode:false,trust:false});
      if(cache.size>5000)cache.clear();
      cache.set(tex,html);
    }
    return '<span class="tex-expression">'+cache.get(tex)+'</span>';
  };
  // Match mathematics in the unescaped content, then format only the prose chunks.
  // This prevents the vocabulary linker from editing KaTeX's markup or annotation.
  window.renderLatexText=function(text,prose=escape){
    const s=String(text??'');let result='',last=0;
    for(const m of s.matchAll(expr)){
      result+=prose(s.slice(last,m.index));
      try{result+=render(m[0])}catch(e){console.error('Unable to typeset math:',m[0],e);result+=escape(m[0])}
      last=m.index+m[0].length;
    }
    return result+prose(s.slice(last));
  };
})();
