import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { build } from 'esbuild'
const bundle = await build({stdin:{contents:"export { projectRoomFrame, projectShade, projectLightLink } from './src/scene/projectViewerGeometry'; export { windows, windowFromHash, windowOrder, xrExperiments } from './src/scene/projects'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',write:false})
const {projectRoomFrame,projectShade,projectLightLink,windows,windowFromHash,windowOrder,xrExperiments}=await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString('base64')}`)
const projectIds=['google-play','pocket','lily','look-closer','breadcrumb','little-helper','desol','data-visualization']
for(const id of projectIds) assert.ok(windowFromHash('#'+id),`Deep link ${id} must resolve to its real room`)
assert.deepEqual(windowOrder.map(index=>windows[index].id),['google-play','pocket','lily','ai-projects','games','data-visualization'])
assert.deepEqual(windows.find(w=>w.id==='ai-projects').projects.map(p=>p.id),['look-closer','breadcrumb'])
assert.deepEqual(windows.find(w=>w.id==='games').projects.map(p=>p.id),['little-helper','desol'])
assert.equal(xrExperiments.links.length,2)
for(const entry of windows) for(const project of entry.projects) {
  for (const media of [project.media, project.previewMedia].filter(Boolean)) {
    assert.ok(media.width > 0 && media.height > 0)
    assert.ok(existsSync('public' + media.src + '.jpg'))
    for (const format of media.formats ?? ['webm', 'mp4']) assert.ok(existsSync('public' + media.src + '.' + format))
  }
}
assert.ok(existsSync('public'+windows.find(w=>w.article).article.media.src+'.webp'))
for (const room of windows) {
  for (const entry of room.article ? [room.article] : room.projects) {
    assert.ok(entry.body.some(text => text.trim() && text !== entry.oneLiner), entry.title + ' needs its own introduction')
  }
}
const rect=(entry,world)=>({left:world.left+entry.rect.x/1536*world.width,top:world.top+entry.rect.y/1024*world.height,width:entry.rect.w/1536*world.width,height:entry.rect.h/1024*world.height})
// A grouped category cuts each matching window out of one continuous wash.
assert.equal(projectShade([
  {left: 10, top: 20, width: 30, height: 15},
  {left: 85, top: 20, width: 30, height: 15},
], 100, 60), 'M0 0H100V60H0Z M10 20H40V35H10Z M85 20H100V35H85Z')
for(const viewport of [{width:1440,height:900},{width:1280,height:600},{width:1920,height:900},{width:1920,height:1080}]) {
  const height=viewport.height>800 && viewport.width===1440?776:viewport.height-44
  const world={left:(viewport.width-height*1.5)/2,top:viewport.height-height,width:height*1.5,height}
  for(const entry of windows) {
    const room=rect(entry,world),west=entry.rect.x<768
    const panel={left:west?viewport.width*.46:viewport.width*.113,top:32,width:Math.min(viewport.width*.427,760),height:viewport.height-64}
    const light=projectLightLink(room,panel,viewport,false)
    assert.ok(light,entry.id+' must have a visible short desktop connection')
    assert.equal(light.axis,'horizontal')
    assert.equal(light.source.x,west?room.left+room.width:room.left)
    assert.equal(light.edge.x,west?panel.left:panel.left+panel.width)
    assert.equal(light.reflection.x,west?0:panel.width)
    assert.ok(light.strength>.5)
    assert.ok(light.reflection.y-light.reflection.radius*1.2>=8-.001,
      entry.id+' receiving patch must not be clipped above the panel')
    assert.ok(light.reflection.y+light.reflection.radius*1.2<=panel.height-8+.001,
      entry.id+' receiving patch must not be clipped below the panel')
    const shade=projectShade([room],viewport.width,viewport.height)
    assert.ok(shade.includes(`H${room.left+room.width}V${room.top+room.height}`))
    assert.deepEqual(projectRoomFrame(world,room,viewport),{x:0,y:0,contextHeight:viewport.height})
  }
}
for(const viewport of [{width:390,height:844},{width:375,height:568},{width:320,height:568},{width:768,height:1024}]) {
  const width=viewport.width===768?1192.5:780
  const world={left:0,top:0,width,height:width/1.5}
  for(const entry of windows) {
    const natural=rect(entry,world),frame=projectRoomFrame(world,natural,viewport)
    const room={...natural,left:natural.left+frame.x,top:natural.top+frame.y}
    assert.equal(frame.contextHeight,viewport.height*.28)
    assert.ok(room.left>=-.001 && room.left+room.width<=viewport.width+.001,entry.id+' must stay horizontally in context')
    assert.ok(room.top>=-.001 && room.top+room.height<=frame.contextHeight+.001,entry.id+' must stay above the initial sheet')
    assert.equal(room.width,natural.width)
    assert.equal(room.height,natural.height)
    // A native pan can finish after opening; recomputing must preserve the target.
    const pannedWorld={...world,left:world.left-137}
    const pannedRoom={...natural,left:natural.left-137}
    const reframed=projectRoomFrame(pannedWorld,pannedRoom,viewport)
    assert.ok(Math.abs(pannedRoom.left+reframed.x-room.left)<.001)
    const panel={left:0,top:frame.contextHeight,width:viewport.width,height:viewport.height-frame.contextHeight}
    const light=projectLightLink(room,panel,viewport,false)
    assert.ok(light)
    assert.equal(light.axis,'vertical')
    assert.equal(light.edge.y,panel.top)
    assert.equal(projectLightLink(room,panel,viewport,true),null)
    assert.equal(projectLightLink(room,{...panel,top:room.top},viewport,false),null)
  }
}
assert.equal(projectLightLink({left:-300,top:100,width:100,height:100},{left:200,top:100,width:400,height:500},{width:1440,height:900},false),null)
console.log('Shared viewer checks passed: all deep links/media/order, six-room mirrored light, native-scale framing, 28% context, short/tablet layouts, expanded-light cleanup.')

// Production Pocket bounds: the old room-centre anchor put the receiving
// patch above the 1920x1080 panel. Preserve both actual layout rectangles.
for (const [room,panel,viewport] of [
  [{left:876.8671875,top:227.0625,width:331.921875,height:124.28125},{left:162.71875,top:155.81640625,width:614.875,height:588.3671875},{width:1440,height:900}],
  [{left:1169.421875,top:181.59375,width:443.1328125,height:165.921875},{left:216.953125,top:244.85546875,width:760,height:590.2890625},{width:1920,height:1080}],
  [{left:1562.1953125,top:229.40625,width:597.1171875,height:223.578125},{left:289.2734375,top:424.85546875,width:760,height:590.2890625},{width:2560,height:1440}],
]) {
  const light=projectLightLink(room,panel,viewport,false)
  assert.ok(light)
  assert.equal(projectLightLink(room,{...panel,width:0,height:0},viewport,false),null,'Closed-dialog bounds must not produce invalid negative-radius SVG')
  assert.ok(light.source.y>room.top && light.source.y<room.top+room.height)
  assert.ok(light.reflection.y-light.reflection.radius*1.2>=8-.001)
  assert.ok(light.reflection.y+light.reflection.radius*1.2<=panel.height-8+.001)
}
console.log('Measured production light anchors keep the complete receiving patch inside Pocket panels, without removing light across the measured 513px wide-screen gap.')
