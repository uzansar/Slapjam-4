/// <reference types="vite/client" />

const games = [
  ['coffee', 'Fill the cup'], ['forms', 'Stamp the forms'], ['phone', 'Connect the phone'],
  ['signal', 'Fix the signal'], ['hamster', 'Catch the hamster'], ['folders', 'File the folders'],
  ['fire', 'Put it out'], ['accounting', 'Feed Accounting'], ['black-hole', 'Stabilize the black hole'],
  ['waste', 'Sort the waste'], ['invasion', 'Repel the invasion']
]

export function mount(play: (selection: {job:number, tier:number, dialogue:boolean}) => void) {
  const panel = document.createElement('section')
  panel.id = 'playtest'
  panel.innerHTML = `
    <style>
      body {box-sizing:border-box;padding-top:100px}
      #office,#station,canvas {width:min(100vw,calc((100dvh - 100px)*.5625))}
      #playtest {position:fixed;inset:0 0 auto;z-index:20;background:#271c4a;color:white;
        font:14px system-ui;text-align:center;border-bottom:2px solid #58dece;height:96px}
      #playtest div {display:flex;align-items:center;justify-content:center;gap:7px;margin:7px auto}
      #playtest :is(select,button,a) {font:600 14px system-ui;border:0;border-radius:5px;
        padding:8px;color:#23123b;background:#f6f7ff;cursor:pointer;text-decoration:none}
      #playtest select:first-child {max-width:57vw}
      #playtest button {background:#ffe624;min-width:70px}
      #playtest output {font-weight:bold;color:#75ffe1}
      #playtest label {cursor:pointer}
    </style>
    <div><select aria-label="Assignment"></select><select aria-label="Difficulty"></select>
    <button type="button">Play</button></div>
    <div><label><input type="checkbox"> Dialogue</label><output>Pick a task</output>
    <a href="./">Full game</a></div>`
  document.body.append(panel)
  const [game, level] = panel.querySelectorAll('select')
  const button = panel.querySelector('button')!
  const status = panel.querySelector('output')!
  const dialogue = panel.querySelector('input')!
  for (const [id,name] of games) game.add(new Option(name,id))
  for (let n=1;n<=4;n++) level.add(new Option('Level '+n,String(n)))
  const params = new URLSearchParams(location.search)
  game.value = params.get('playtest') || 'black-hole'
  if (game.selectedIndex < 0) game.selectedIndex = 0
  level.value = params.get('level') || '1'
  if (level.selectedIndex < 0) level.selectedIndex = 0
  const menu = document.querySelector<HTMLButtonElement>('#clock-in')!
  menu.hidden = true
  let playing = false
  function launch() {
    playing = true
    button.textContent = 'Restart'
    status.textContent = 'Testing'
    button.blur()
    play({job:game.selectedIndex, tier:level.selectedIndex, dialogue:dialogue.checked})
  }
  function change() {
    history.replaceState(null,'','?playtest='+game.value+'&level='+level.value)
    button.textContent = 'Play'
    if (playing) launch()
  }
  game.onchange = level.onchange = change
  button.onclick = launch
  return (won:boolean) => {
    playing = false
    button.textContent = 'Replay'
    status.textContent = won ? 'Passed' : 'Timed out'
  }
}
