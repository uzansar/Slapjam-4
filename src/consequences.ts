import type { jobs } from './progression'

type Kind = typeof jobs[number]
const ink = '#231338', cream = '#fff4cc', red = '#ee4050', gold = '#ffcf43'
const violet = '#8548bb', mint = '#81ffdf', blue = '#537add'
const palette: Record<string,string> = {
  X:ink, W:cream, Y:gold, R:red, P:'#ff889c', V:violet, B:blue, C:mint,
  O:'#e98036', T:'#ffbb63', H:'#a34136', S:'#8b98c2', D:'#43446d', A:'#ceeaff',
  L:'#a8f74b', G:'#36a568', F:'#fff', K:'#12112c', M:'#e380ff'
}

// The office uses a 180 x 320 logical grid. Both layers are painted only on
// a timeout, and live inside the request scene so they never appear on menus.
function painter(ctx: CanvasRenderingContext2D) {
  function box(x:number,y:number,w:number,h:number,color=ink) {
    ctx.fillStyle=color
    ctx.fillRect(x,y,w,h)
  }
  function sprite(x:number,y:number,rows:string[],scale=1) {
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++){
        const c=palette[row[i]]
        if(c) box(x+i*scale,y+j*scale,scale,scale,c)
      }
    })
  }
  function oval(x:number,y:number,w:number,h:number,color:string) {
    for(let j=0;j<h;j++){
      const span=Math.round(w*Math.sqrt(1-((j+.5)/h*2-1)**2))
      box(x+Math.floor((w-span)/2),y+j,span,1,color)
    }
  }
  function shadow(x:number,y:number,w:number) { oval(x,y,w,5,'#35123866') }
  function glint(x:number,y:number,c=cream) {
    box(x-2,y,5,1,c); box(x,y-2,1,5,c)
  }
  function puddle(x:number,y:number,toxic:boolean) {
    const dark=toxic?'#195c51':'#572337', mid=toxic?'#52cd39':'#913f28'
    const light=toxic?'#cdff46':'#e69656'
    for(const [u,v,w,h] of [[0,4,21,8],[9,0,19,10],[20,6,12,7],[34,3,5,3],[-6,9,4,2]]){
      oval(x+u-1,y+v,w+2,h+1,dark)
      oval(x+u,y+v,w,h-1,mid)
      box(x+u+2,y+v+1,Math.max(1,w>>2),1,light)
    }
    if(toxic) {
      glint(x+18,y-1)
      for(const [u,v] of [[6,1],[12,-3],[26,3]]){
        oval(x+u,y+v,4,4,dark);box(x+u+1,y+v,2,3,light)
      }
    }
  }
  function splash(toxic:boolean) {
    const dark=toxic?'#155548':'#67263b', mid=toxic?'#60cb28':'#a34827'
    const light=toxic?'#ceff54':'#f19b50'
    for(const [x,y,r,len] of [[6,113,3,5],[13,118,5,13],[24,114,8,19],[31,119,4,9],[33,105,2,2],[17,109,2,2],[5,127,2,2]]){
      box(x-2,y,4,len,dark);oval(x-2,y+len-2,4,4,dark)
      oval(x-r,y-r,2*r,2*r,dark)
      oval(x-r+1,y-r+1,2*r-2,2*r-2,mid)
      box(x-1,y,2,len,mid);box(x-r+2,y-1,2,1,light)
    }
    if(toxic){glint(27,112);glint(12,121)}
  }
  function paper(x:number,y:number,slant:number,folder=false) {
    const color=folder?gold:'#fff8db'
    for(let j=0;j<15;j++){
      const a=x+Math.floor(j*slant/5)
      box(a,y+j,20,1)
      if(j>0 && j<14) box(a+1,y+j,18,1,j===13?'#cc946d':color)
      if(!folder && (j===3||j===5||j===7))box(a+3,y+j,j===7?7:13,1,'#817292')
      if(!folder && j>=8 && j<=11)box(a+10,y+j,8,1,j===8||j===11?red:'#ffac93')
      if(folder && j===3)box(a+1,y+j,18,1,'#d7772d')
    }
    if(folder){
      box(x+1,y-3,9,4);box(x+2,y-2,7,4,gold)
      box(x+6,y+6,10,5,cream);box(x+8,y+8,6,1,'#98614b')
    }
  }
  function hamster(x:number,y:number) {
    sprite(x,y,[
      '..XXX.....XXX..','.XTPX.XXX.XPTX.','.XTOXTTTTTXOTX.',
      '..XTTTWWTTTTX..','.XOTTTWWTTTTOX.','.XTXXTWWWTXXTX.',
      'XTTFXWWWWWXFTTX','XOWXXWWWWWXXWOX','XWPWWWXXXWWWPWX',
      'XWWWWWWPWWWWWWX','.XWWWWXWXWWWWX.','..XWPWWWWWPWX..',
      '...XXPXXXPXX...','.....X...X.....'
    ],2)
  }
  function tentacle(x:number,y:number,flip:number) {
    // Taper the curl and put pink suckers along its inner edge.
    for(let i=0;i<30;i++){
      const w=12-Math.floor(i/3)
      const a=x+Math.round(flip*8*Math.sin(i/6))
      box(a,y-i,w,1)
      box(a+1,y-i,w-2,1,violet)
      if(w>5)box(a+2,y-i,2,1,'#b474ef')
      if(i%5===2&&w>5)box(a+w-4,y-i,3,2,'#ff95bb')
    }
  }
  function fire(x:number,y:number) {
    sprite(x,y,[
      '.......X.....','......XRX....','.....XROX....','..X..XROOX...',
      '.XRX.XRYOX...','.XROXROYOX.X.','.XROOOYYOXXRX','XROOOYYYOOORX',
      'XROYYYYYYOORX','XROYWWYYYOORX','XROYWFWYYOORX','.XROWWWYOORX.',
      '..XROYYOORX..','...XXXXXXX...'
    ],2)
    box(x+5,y-2,2,3,red);box(x+17,y-6,2,3,gold)
  }
  function handset(x:number,y:number) {
    sprite(x,y,[
      '...XXXXXXXXX...','.XXPPPRRRRRRXX.','XPRRRRRRRRRRRRX',
      'XRRRHXXXXXHRRRX','XRRHX.....XHRRX','XHHHX.....XHHHX',
      '.XXX.......XXX.'
    ],2)
  }
  function saucer(x:number,y:number) {
    sprite(x,y,[
      '.....XXXXX.....','....XCCCCCX....','...XCFCCBBCX...','...XCCBBBBBX...',
      '..XXBBBBBBBXX..','.XAAASSSSSSSSX.','XSSSSSSSSSSSSSX','XDYDDDYDDDYDDDX',
      '.XXDDDDDDDDDXX.','...XXXXXXXXX...'
    ],2)
  }
  function hole(x:number,y:number) {
    for(const [r,c] of [[13,ink],[12,'#ed6239'],[10,gold],[9,'#110e29']] as const)
      oval(x-r,y-r,r*2,r*2,c)
    for(let i=-18;i<=18;i++){
      const a=y-Math.round(i/5)
      box(x+i,a-2,1,5,'#e5512c');box(x+i,a-1,1,2,gold)
      if(Math.abs(i)<13)box(x+i,a-1,1,1,cream)
    }
    glint(x-12,y-10);glint(x+14,y+8)
  }
  function antenna(x:number,y:number) {
    sprite(x,y,[
      'XX...........XX','XAX.........XAX','.XSX.......XSX.',
      '..XSX.....XSX..','...XSX...XSX...','....XX..XSX....',
      '...XX..XSX.....','..XSX.XSX......','...XSXSX.......',
      '....XSX........','..XXXXXXX......','.XASSSSSDX.....',
      '.XDDDDDDDX.....','..XXXXXXX......'
    ],2)
    glint(x+7,y+10,gold)
  }
  function desk(kind:Kind) {
    switch(kind){
      case 'coffee': puddle(117,266,false);break
      case 'waste': puddle(44,264,true);break
      case 'forms':
        shadow(34,272,42);paper(34,257,2);paper(54,260,-2);paper(42,261,1);break
      case 'folders':
        shadow(24,271,40);paper(26,254,-1,true);paper(35,258,2);paper(42,260,-2,true);break
      case 'phone':
        for(let i=0;i<7;i++)oval(113+i*4,277+i%2,6,4,ink)
        shadow(92,274,33);handset(93,263);break
      case 'signal':
        shadow(58,269,24);antenna(55,243);glint(77,254,gold);break
      case 'hamster':
        shadow(5,256,29);hamster(5,231);break
      case 'fire':
        shadow(31,271,32);paper(33,259,2);fire(33,245);break
      case 'accounting':
        oval(109,271,26,7,ink);tentacle(115,274,1);break
      case 'void':
        shadow(85,274,28);hole(99,258);break
      case 'invasion':
        shadow(44,271,36);saucer(46,253)
        for(const x of [40,80])glint(x,267,gold)
        break
    }
  }
  function background(kind:Kind) {
    switch(kind){
      case 'coffee': splash(false);break
      case 'waste': splash(true);break
      case 'forms':
        paper(5,104,2);paper(17,118,-1);paper(6,129,1)
        for(const [x,y] of [[14,104],[26,118],[15,129]])box(x,y,3,3,red)
        break
      case 'folders':
        box(0,151,36,5);box(0,152,35,2,'#b5c6e8')
        for(const [x,y,c] of [[2,146,blue],[5,141,red],[1,136,mint],[4,131,gold]] as const){
          box(x,y,30,6);box(x+1,y+1,28,4,c);box(x+4,y+2,11,2,cream)
        }
        paper(7,116,-1,true);break
      case 'phone':
        box(12,104,14,10);box(13,105,12,8,'#b4c3dd');box(16,108,6,4)
        box(18,110,2,39)
        for(let i=0;i<9;i++)box(16,110+i*4,6,2)
        handset(4,137);break
      case 'signal':
        box(3,111,34,27);box(5,113,30,23,'#554670');box(7,115,26,17,ink)
        for(let j=0;j<14;j++)for(let i=0;i<12;i++)
          box(8+i*2,116+j,2,1,[cream,'#53619a','#97a5dd',ink][(i*7+j*3+i*j*j)%4])
        box(28,133,4,2,red);glint(6,109,gold);glint(34,139,gold);break
      case 'hamster':
        hamster(2,129);box(0,155,32,2,ink);box(1,155,30,1,cream);break
      case 'fire':
        for(const [x,y,w] of [[9,120,19],[5,109,20],[11,97,23]])
          oval(x,y,w,16,'#443453cc')
        fire(4,128);break
      case 'accounting':
        box(0,138,33,7);box(1,139,31,5,'#653574')
        tentacle(14,141,1);tentacle(5,142,-.45)
        box(0,143,33,2,'#7994bb');break
      case 'void':hole(21,119);break
      case 'invasion':
        for(let i=0;i<30;i++)box(14-(i>>2),120+i,10+(i>>2)*2,1,'#bfff5488')
        saucer(4,104);glint(16,140);glint(25,130);break
    }
  }
  return {desk,background}
}

export function officeDamage(request:HTMLElement) {
  const layer=document.createElement('canvas')
  layer.width=180
  layer.height=320
  layer.id='office-damage'
  layer.setAttribute('aria-hidden','true')
  layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'
  request.prepend(layer)
  const ctx=layer.getContext('2d')!
  const art=painter(ctx)
  return {
    warning(strikes:number,kind:Kind){
      if(strikes===1) art.desk(kind)
      if(strikes===2) art.background(kind)
    },
    reset(){ctx.clearRect(0,0,180,320)}
  }
}
