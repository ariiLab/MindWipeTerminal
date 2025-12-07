const introLines = [
  "> Welcome",
  "> Are you sure you want to delete all the memories?",
  "> To step into your memories again-- click Replay."
];

const linesEl = document.getElementById('lines');
const controlsEl = document.getElementById('controls');
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const replayBtn = document.getElementById('replayBtn');
const postEl = document.getElementById('post');

let locked = false;

function typeLine(text, speed = 26, keepCursor = false){
  return new Promise(resolve => {
    if(keepCursor){
      // Remove any existing persistent cursor from previous question lines
      const oldCursor = document.querySelector('.prompt .cursor');
      if(oldCursor) oldCursor.remove();
    }

    const div = document.createElement('div');
    div.className = 'prompt';
    linesEl.appendChild(div);

    let i = 0;

    const cursor = document.createElement('span');
    cursor.className = 'cursor';

    function step(){
      if(i <= text.length){
        div.textContent = text.slice(0, i);
        div.appendChild(cursor);
        i++;
        setTimeout(step, speed);
      } else {
        if(!keepCursor){
          cursor.remove(); // remove cursor for normal lines
        }
        resolve();
      }
    }
    step();
  });
}


function wait(ms){
  return new Promise(r => setTimeout(r, ms));
}

async function runIntro(){
  linesEl.textContent = "";
  postEl.hidden = true;
  
  for(let i = 0; i< introLines.length; i++) {
    const line = introLines[i];
    const keepCursor = (i === introLines.length - 1);
    await typeLine(line, 26, keepCursor);

    linesEl.scrollTop = linesEl.scrollHeight;

    await wait(350);
  }
  
  controlsEl.hidden = false;
  enableButtons(true);
}

function enableButtons(state){
  yesBtn.disabled = !state;
  noBtn.disabled = !state;
  replayBtn.disabled = !state;
}

async function replayMemories(){
  if(locked) return;
  locked = true;

  enableButtons(false);
  controlsEl.hidden = true;
  postEl.hidden = true;

  await typeLine("> Replaying memories...");

  await wait(5000);

  await typeLine("> Replay finished.");

  await wait(300);
  await typeLine("> Are you sure you want to delete all the memories?", 26, true);

  controlsEl.hidden = false;
  enableButtons(true);
  locked = false;
}

async function confirmYes(){
  if(locked) return;
  locked = true;

  enableButtons(false);
  await typeLine("> Memories deleted.");
  locked = false;
}

async function confirmNo(){
  if(locked) return;
  locked = true;

  enableButtons(false);
  await typeLine("> Operation canceled.");

//glitch starts//
  setTimeout(() => {
    document.getElementById("terminal").classList.add("screen-shake");
    linesEl.classList.add("glitch");
  }, 300);

//glitch ends//
  setTimeout(() => {
    document.getElementById("terminal").classList.remove("screen-shake");
    linesEl.classList.remove("glitch");
    
    typeLine("> System stabillizing...")
  }, 2000);

//return to mainmenu//
    setTimeout(() => {
    runIntro();
}, 3500);
;
  locked = false;
}

yesBtn.addEventListener('click', confirmYes);
noBtn.addEventListener('click', confirmNo);
replayBtn.addEventListener('click', replayMemories);

window.addEventListener('keydown', e => {
  if(locked) return;
  const k = e.key.toLowerCase();
  if(k === 'y') yesBtn.click();
  if(k === 'n') noBtn.click();
  if(k === 'r') replayBtn.click();
});


runIntro();
