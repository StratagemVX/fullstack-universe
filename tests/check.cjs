const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const html = fs.readFileSync('dist/index.html','utf8')
const files = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1])
const env = vm.createContext({window:{addEventListener(){}},document:{addEventListener(){}},matchMedia:()=>({matches:false})})
for(const file of files){
  const data = fs.readFileSync('dist/'+file)
  assert(data.length>0,file)
  if(file.endsWith('.js')){
    // Run classic scripts in HTML order, skipping only the initial DOM render.
    vm.runInContext(data.toString().replace(/^navigate\(\)$/m,''),env,{filename:file})
  }
}
const {modules,lessons,projects,journeys}=vm.runInContext('({modules,lessons,projects,journeys})',env)
assert.equal(modules.length,39)
assert.equal(lessons.length,252)
assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length)
for(const l of lessons) assert(l.steps.length,l.name)
assert.equal(projects.length,25)
assert.equal(journeys.length,projects.length)
let count=0
for(const [i,p] of journeys.entries()){
  assert.equal(p.name,projects[i][0])
  for(const s of p.steps){
    count++
    const context=p.name+' / '+s.title
    assert(s.body && s.route && s.title && s.screen && s.tag,context)
    assert.equal(s.coords.length,s.nodes.length)
    for(const [j,key] of [...s.nodes].entries()){
      assert(p.actors[key],context)
      assert(s.coords[j].every(Number.isFinite),context)
    }
    for(const hop of s.route.split(' ')){
      assert.match(hop,/^[a-z][<>!~][a-z]$/,context)
      assert(s.nodes.includes(hop[0]) && s.nodes.includes(hop[2]),context+' '+hop)
    }
  }
}
assert.equal(count,369)
console.log('Passed:',modules.length,'modules,',lessons.length,'lessons,',projects.length,'projects,',count,'steps')
