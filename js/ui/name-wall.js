
import {gameState} from "../core/state.js";

import {
    hiddenMarks
} from "../data/name-wall.js";

import {
    placeTablet,
    canIlluminate,
    detectMark,
    solveNameWall
} from "../systems/name-wall.js";

import {clues} from "../data/clues.js";

export function handleNameWall(engine,id){
    const s=gameState;

    if(
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]")
    ){
        return;
    }

    if(s.flags.nameWallSolved){
        return engine.readClue("erased_name");
    }

    if(id==="name_wall_tablet"){
        if(s.flags.nameTabletPlaced){
            return engine.showMessage(
                "석판이 단단히 고정되어 있다. 이제 지워진 이름을 읽을 방법이 필요하다."
            );
        }

        if(!s.inventory.includes("name_tablet")){
            return engine.showMessage(
                "받침대에 직사각형 홈이 있다. 수호자의 방을 더 조사해 보자."
            );
        }

        if(s.selectedItem!=="name_tablet"){
            return engine.showMessage(
                "기록실에서 발견한 석판과 크기가 정확히 같다."
            );
        }

        if(placeTablet(s)){
            engine.render();

            return engine.showMessage(
                "석판이 제자리에 들어갔다. 잠시 벽 위로 희미한 빛이 흘렀다.",
                7000
            );
        }

        return;
    }

    if(!s.flags.nameTabletPlaced){
        return engine.showMessage(
            "중앙의 비어 있는 자리와 아래쪽 받침대가 연결되어 있다."
        );
    }

    if(!s.inventory.includes("memory_lantern")){
        return engine.showMessage(
            "수호자의 편지가 떠오른다. 등불 안에 호수의 빛을 담으라고 했다.",
            7000
        );
    }

    if(!canIlluminate(s)){
        return engine.showMessage(
            "기억의 등불을 선택하고 석벽을 비춰 보자."
        );
    }

    openLightSearch(engine);
}

function openLightSearch(engine){
    const s=gameState;

    const found=new Set();

    const d=document.createElement("dialog");

    d.id="name-wall-dialog";

    d.setAttribute(
        "aria-label",
        "기억의 등불로 석벽 조사"
    );

    d.innerHTML=`
        <style>
        #name-wall-dialog::backdrop{
            background:#01090def;
            backdrop-filter:blur(5px);
        }

        #name-wall-dialog{
            width:min(96vw,1000px);
            max-height:95dvh;
            padding:0;
            overflow:auto;
            box-sizing:border-box;
            border:1px solid #9b8354;
            border-radius:14px;
            background:#0b1e24;
            color:#eee2c4;
            text-align:center;
            box-shadow:0 20px 100px #000c;
        }

        #name-wall-dialog .light-field{
            position:relative;
            aspect-ratio:16/9;
            width:100%;
            overflow:hidden;
            touch-action:none;
            cursor:crosshair;
            user-select:none;
            background:#000;
        }

        #name-wall-dialog .wall-image{
            width:100%;
            height:100%;
            object-fit:cover;
            pointer-events:none;
            display:block;
        }

        #name-wall-dialog .light-mask{
            position:absolute;
            inset:0;
            pointer-events:none;
            background:radial-gradient(
                circle at var(--lx,50%) var(--ly,50%),
                #93fff51c 0%,
                #58d9da12 7%,
                #02151b55 14%,
                #02090dee 29%,
                #010709f5 100%
            );
        }

        #name-wall-dialog .light-mark{
            position:absolute;
            transform:translate(-50%,-50%);
            font-size:clamp(23px,4vw,46px);
            color:#c8fff4;
            pointer-events:none;
            text-shadow:
                0 0 8px #94fff3,
                0 0 20px #55e8da,
                0 0 40px #3bd6eb;
            animation:memoryReveal .7s ease-out;
        }

        @keyframes memoryReveal{
            from{
                opacity:0;
                transform:translate(-50%,-50%) scale(.4);
            }
            to{
                opacity:1;
                transform:translate(-50%,-50%) scale(1);
            }
        }

        #name-wall-dialog .light-header{
            padding:15px;
            letter-spacing:3px;
            font-family:serif;
            font-size:20px;
        }

        #name-wall-dialog .light-info{
            padding:15px;
        }

        #name-wall-dialog .light-message{
            font-size:15px;
            line-height:1.7;
            min-height:26px;
            margin-bottom:10px;
            white-space:pre-line;
        }

        #name-wall-dialog .light-progress{
            color:#93ded4;
            margin-bottom:13px;
            letter-spacing:2px;
        }

        #name-wall-dialog button{
            background:#1c393d;
            color:#eee2c4;
            border:1px solid #99865e;
            border-radius:7px;
            padding:11px 26px;
            cursor:pointer;
            font:inherit;
            min-height:44px;
        }

        @media(max-width:600px){
            #name-wall-dialog .light-header{
                font-size:16px;
                padding:10px;
            }

            #name-wall-dialog .light-message{
                font-size:13px;
            }

            #name-wall-dialog .light-info{
                padding:10px;
            }
        }

        @media(prefers-reduced-motion:reduce){
            #name-wall-dialog .light-mark{
                animation:none;
            }
        }
        </style>

        <div class="light-header">
            이름의 석벽
        </div>

        <div class="light-field"
             tabindex="0"
             aria-label="마우스, 터치 또는 방향키로 등불 이동">

            <img class="wall-image"
                src="./assets/backgrounds/temple/wall_of_names.png"
                draggable="false"
                alt="이름이 새겨진 석벽">

            <div class="light-mask"></div>

        </div>

        <div class="light-info">

            <div class="light-message"
                 aria-live="polite">
                등불을 움직여 사라진 세 개의 흔적을 찾아보자.
            </div>

            <div class="light-progress">
                발견한 흔적 0 / 3
            </div>

            <button type="button" class="light-close">
                돌아가기
            </button>

        </div>
    `;

    const field=d.querySelector(".light-field");
    const mask=d.querySelector(".light-mask");

    const message=d.querySelector(".light-message");
    const progress=d.querySelector(".light-progress");
    const close=d.querySelector(".light-close");

    let x=50;
    let y=50;

    let completed=false;

    function reveal(px,py){
        if(completed)return;

        x=Math.max(0,Math.min(100,px));
        y=Math.max(0,Math.min(100,py));

        mask.style.setProperty("--lx",x+"%");
        mask.style.setProperty("--ly",y+"%");

        const mark=detectMark(x,y);

        if(!mark||found.has(mark.id)){
            return;
        }

        found.add(mark.id);

        const symbol=document.createElement("span");

        symbol.className="light-mark";

        symbol.textContent=
            mark.id==="feather"?"✦":mark.symbol;

        symbol.style.left=mark.x+"%";
        symbol.style.top=mark.y+"%";

        symbol.setAttribute(
            "aria-label",
            mark.name
        );

        field.appendChild(symbol);

        message.textContent=
            mark.name+" — "+mark.message;

        progress.textContent=
            "발견한 흔적 "+found.size+" / "+hiddenMarks.length;

        if(found.size===hiddenMarks.length){
            if(solveNameWall(s,[...found])){
                completed=true;

                mask.style.transition="opacity 1.5s";
                mask.style.opacity="0";

                progress.textContent=
                    "지워진 이름이 되살아났다.";

                message.textContent=
                    clues.erased_name.content;

                close.textContent="기록에 보관";

                engine.render();

                close.focus();
            }
        }
    }

    function pointer(e){
        if(completed)return;

        const rect=field.getBoundingClientRect();

        if(!rect.width||!rect.height)return;

        reveal(
            (e.clientX-rect.left)/rect.width*100,
            (e.clientY-rect.top)/rect.height*100
        );
    }

    field.addEventListener("pointerdown",e=>{
        field.setPointerCapture(e.pointerId);
        pointer(e);
    });

    field.addEventListener("pointermove",e=>{
        if(
            e.pointerType==="mouse" ||
            field.hasPointerCapture(e.pointerId)
        ){
            pointer(e);
        }
    });

    close.onclick=()=>d.close();

    d.addEventListener("keydown",e=>{
        e.stopPropagation();

        if(e.key==="Escape"){
            e.preventDefault();
            d.close();
            return;
        }

        if(completed)return;

        const moves={
            ArrowLeft:[-3,0],
            ArrowRight:[3,0],
            ArrowUp:[0,-4],
            ArrowDown:[0,4]
        };

        if(Object.hasOwn(moves,e.key)){
            e.preventDefault();

            const [dx,dy]=moves[e.key];

            reveal(x+dx,y+dy);
        }
    });

    d.addEventListener("close",()=>{
        d.remove();
    },{once:true});

    document.body.appendChild(d);

    d.showModal();

    field.focus();
}
