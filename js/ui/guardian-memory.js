
import {gameState} from "../core/state.js";

import {items} from "../data/items.js";

import {
    solveGuardianMemory
} from "../systems/guardian-memory.js";

export function openGuardianMemory(engine){
    const s=gameState;

    if(
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]")
    ){
        return;
    }

    if(s.flags.guardianMemoryOpened){
        return engine.move("memory_stairs");
    }

    if(!s.discoveredClues.includes("boat_memory")){
        return engine.showMessage(
            "태양과 달, 서로 반대 방향으로 흐르는 두 개의 파도. 문양 아래에는 일곱 척의 배가 새겨져 있다.",
            8000
        );
    }

    const d=document.createElement("dialog");

    d.id="guardian-memory-dialog";

    d.setAttribute(
        "aria-label",
        "수호자의 기억 장치"
    );

    const base="./assets/backgrounds/temple/";

    d.innerHTML=`
        <style>
        #guardian-memory-dialog::backdrop{
            background:#020c10e8;
            backdrop-filter:blur(6px);
        }

        #guardian-memory-dialog{
            width:min(94vw,850px);
            max-height:94dvh;
            overflow:auto;
            box-sizing:border-box;
            background:#101e20;
            border:1px solid #a68c59;
            border-radius:14px;
            padding:0;
            color:#ecdfbf;
            text-align:center;
            box-shadow:0 24px 100px #000b;
        }

        #guardian-memory-dialog .memory-image{
            position:relative;
            width:100%;
            aspect-ratio:16/9;
            overflow:hidden;
        }

        #guardian-memory-dialog .memory-bg{
            display:block;
            width:100%;
            height:100%;
            object-fit:cover;
        }

        #guardian-memory-dialog button{
            cursor:pointer;
            touch-action:manipulation;
            font:inherit;
        }

        #guardian-memory-dialog .memory-socket{
            position:absolute;
            background:transparent;
            border:1px solid #f6d78b66;
            border-radius:50%;
            padding:0;
            transition:
                background .25s,
                box-shadow .25s;
        }

        #guardian-memory-dialog .memory-socket:hover,
        #guardian-memory-dialog .memory-socket:focus-visible{
            box-shadow:0 0 26px #e8c98588;
            background:#ffe5a315;
        }

        #guardian-memory-dialog .memory-left{
            left:17%;
            top:28%;
            width:24%;
            height:52%;
        }

        #guardian-memory-dialog .memory-right{
            left:58%;
            top:31%;
            width:23%;
            height:42%;
        }

        #guardian-memory-dialog .memory-socket img{
            width:90%;
            height:90%;
            object-fit:contain;
            pointer-events:none;
            filter:drop-shadow(0 4px 5px #0008);
        }

        #guardian-memory-dialog .memory-bottom{
            padding:15px;
            background:
                linear-gradient(
                    180deg,
                    #1a3030,
                    #101e20
                );
        }

        #guardian-memory-dialog .memory-text{
            font-size:15px;
            line-height:1.7;
            min-height:28px;
            margin:0 0 13px;
            white-space:pre-line;
        }

        #guardian-memory-dialog .memory-controls{
            display:flex;
            justify-content:center;
            align-items:center;
            flex-wrap:wrap;
            gap:9px;
        }

        #guardian-memory-dialog .memory-controls button{
            color:#e9dfc5;
            border:1px solid #8b7953;
            background:#162829;
            border-radius:7px;
            padding:9px 15px;
            min-height:44px;
        }

        #guardian-memory-dialog .memory-controls button.active{
            border-color:#f5ce79;
            background:#58472a;
            box-shadow:0 0 12px #e2b75a44;
        }

        #guardian-memory-dialog .memory-controls button:disabled{
            opacity:.35;
            cursor:default;
        }

        #guardian-memory-dialog .memory-controls img{
            width:36px;
            height:36px;
            object-fit:contain;
            vertical-align:middle;
            margin-right:6px;
        }

        #guardian-memory-dialog .memory-enter{
            background:#24504d !important;
            border-color:#8ac8bb !important;
        }

        @media(max-width:600px){
            #guardian-memory-dialog .memory-bottom{
                padding:10px;
            }

            #guardian-memory-dialog .memory-text{
                font-size:13px;
            }

            #guardian-memory-dialog .memory-controls button{
                font-size:12px;
                padding:7px 10px;
            }
        }
        </style>

        <div class="memory-image">

            <img class="memory-bg"
                 alt="수호자의 기억 장치">

            <button type="button"
                class="memory-socket memory-left"
                aria-label="왼쪽 왜가리 모양의 홈">
            </button>

            <button type="button"
                class="memory-socket memory-right"
                aria-label="오른쪽 원형 홈">
            </button>

        </div>

        <div class="memory-bottom">

            <p class="memory-text"
               aria-live="polite">
                새는 이름을 기억하고, 진주는 바다를 기억한다.
            </p>

            <div class="memory-controls"></div>

        </div>
    `;

    const bg=d.querySelector(".memory-bg");

    bg.src=base+"guardian_memory_locked.png";

    const left=d.querySelector(".memory-left");
    const right=d.querySelector(".memory-right");

    const text=d.querySelector(".memory-text");

    const controls=d.querySelector(
        ".memory-controls"
    );

    const placed={
        left:null,
        right:null
    };

    let selected=null;
    let completed=false;

    const buttons={};

    function refresh(){
        for(const [side,button] of [
            ["left",left],
            ["right",right]
        ]){
            button.replaceChildren();

            const id=placed[side];

            if(id){
                const img=document.createElement("img");

                img.src=items[id].image;
                img.alt=items[id].name;

                button.appendChild(img);
            }
        }

        for(const [id,b] of Object.entries(buttons)){
            b.classList.toggle(
                "active",
                selected===id
            );

            b.disabled=
                !s.inventory.includes(id) ||
                Object.values(placed).includes(id);

            b.setAttribute(
                "aria-pressed",
                String(selected===id)
            );
        }
    }

    function complete(){
        completed=true;

        left.hidden=true;
        right.hidden=true;

        bg.src=base+"guardian_memory_open.png";

        text.textContent=
            "낮은 진동이 신전 전체에 퍼진다. 돌바닥 아래에서 오래된 계단이 모습을 드러냈다.";

        controls.replaceChildren();

        const enter=document.createElement("button");

        enter.type="button";
        enter.className="memory-enter";
        enter.textContent="지하 계단으로";

        enter.onclick=()=>{
            d.close();
            engine.move("memory_stairs");
        };

        const stay=document.createElement("button");

        stay.type="button";
        stay.textContent="돌아가기";
        stay.onclick=()=>d.close();

        controls.append(enter,stay);

        engine.render();

        enter.focus();
    }

    function insert(side){
        if(completed)return;

        if(placed[side]){
            placed[side]=null;
            selected=null;

            text.textContent=
                "홈에서 유물을 꺼냈다.";

            refresh();

            return;
        }

        if(!selected){
            text.textContent=
                "아래에서 사용할 물건을 먼저 선택하자.";

            return;
        }

        if(
            (side==="left" && selected!=="brass_heron") ||
            (side==="right" && selected!=="crystal_pearl")
        ){
            text.textContent=
                "홈의 형태와 맞지 않는다.";

            return;
        }

        placed[side]=selected;
        selected=null;

        refresh();

        text.textContent=
            "작은 금속음이 울렸다. 다른 홈도 살펴보자.";

        if(placed.left && placed.right){
            const result=solveGuardianMemory(
                s,
                placed.left,
                placed.right
            );

            if(result){
                complete();
            }else{
                text.textContent=
                    "아직 장치를 작동시킬 수 없다.";
            }
        }
    }

    left.onclick=()=>insert("left");
    right.onclick=()=>insert("right");

    for(const id of [
        "brass_heron",
        "crystal_pearl"
    ]){
        const b=document.createElement("button");

        b.type="button";

        const img=document.createElement("img");

        img.src=items[id].image;
        img.alt="";

        b.append(
            img,
            document.createTextNode(items[id].name)
        );

        b.onclick=()=>{
            selected=selected===id?null:id;

            text.textContent=selected
                ?items[id].name+" — 장착할 홈을 선택하자."
                :"선택을 해제했다.";

            refresh();
        };

        buttons[id]=b;
        controls.appendChild(b);
    }

    const close=document.createElement("button");

    close.type="button";
    close.textContent="닫기";

    close.onclick=()=>d.close();

    controls.appendChild(close);

    d.addEventListener("keydown",e=>{
        e.stopPropagation();

        if(e.key==="Escape"){
            e.preventDefault();
            d.close();
        }
    });

    d.addEventListener("close",()=>{
        d.remove();
    },{once:true});

    document.body.appendChild(d);

    refresh();

    d.showModal();
}
