
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('stack-'+key))??fallback}catch{return fallback}}
