
import {gameState} from "../core/state.js";

import {
    memories,
    traces
} from "../data/memory-hall.js";

import {
    solveMemoryHall
} from "../systems/memory-hall.js";

export function openMemoryHall(engine){
    const s=gameState;

    if(
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]")
    ){
        return;
    }

    if(s.flags.memoryHallAwakened){
        return engine.showMessage(
            "여섯 기둥의 빛이 하나로 이어져 있다. 중앙 통로의 기록을 조사해 보자."
        );
    }

    const d=document.createElement("dialog");

    d.id="memory-link-dialog";

    d.setAttribute(
        "aria-label",
        "기억을 잇는 장치"
    );

    d.innerHTML=`
        <style>
        #memory-link-dialog::backdrop{
            background:#031215dc;
            backdrop-filter:blur(6px);
        }

        #memory-link-dialog{
            width:min(94vw,650px);
            max-height:92dvh;
            overflow:auto;
            padding:22px;
            box-sizing:border-box;
            color:#efe6ca;
            border:1px solid #a18a59;
            border-radius:15px;
            background:
                radial-gradient(
                    ellipse at top,
                    #254946,
                    #0a1c23 85%
                );
            box-shadow:0 20px 100px #000a;
            text-align:center;
        }

        #memory-link-dialog h2{
            letter-spacing:4px;
            font-family:serif;
            font-size:23px;
            margin:0 0 12px;
        }

        #memory-link-dialog p{
            line-height:1.7;
            font-size:14px;
        }

        #memory-link-dialog .link-board{
            display:grid;
            grid-template-columns:1fr 22% 1fr;
            align-items:stretch;
            position:relative;
            margin:22px 0;
        }

        #memory-link-dialog .link-column{
            display:grid;
            grid-template-rows:repeat(3,1fr);
            gap:18px;
        }

        #memory-link-dialog button{
            background:#132c32;
            border:1px solid #837451;
            color:#efe1c0;
            font:inherit;
            cursor:pointer;
            border-radius:8px;
            padding:12px;
            touch-action:manipulation;
            transition:
                background .2s,
                border-color .2s,
                box-shadow .2s;
        }

        #memory-link-dialog .link-column button{
            min-height:72px;
        }

        #memory-link-dialog button:hover{
            border-color:#dfc18a;
        }

        #memory-link-dialog button.selected{
            background:#4b432c;
            border-color:#f3ce86;
            box-shadow:0 0 16px #d9aa5544;
        }

        #memory-link-dialog button.connected{
            background:#1d4b4c;
            border-color:#77cabb;
        }

        #memory-link-dialog .link-lines{
            width:100%;
            height:100%;
            overflow:visible;
            pointer-events:none;
        }

        #memory-link-dialog .link-description{
            box-sizing:border-box;
            background:#07181c88;
            border:1px solid #67868055;
            border-radius:8px;
            padding:14px;
            min-height:88px;
            color:#bfdfd6;
            line-height:1.8;
            font-size:14px;
        }

        #memory-link-dialog .link-actions{
            display:flex;
            flex-wrap:wrap;
            justify-content:center;
            gap:9px;
            margin-top:18px;
        }

        #memory-link-dialog .link-confirm{
            background:#28524d;
            border-color:#80bcab;
        }

        #memory-link-dialog button:disabled{
            opacity:.4;
            cursor:default;
        }

        @media(max-width:550px){
            #memory-link-dialog{
                padding:15px;
            }

            #memory-link-dialog button{
                font-size:13px;
                padding:9px 5px;
            }

            #memory-link-dialog .link-column button{
                min-height:60px;
            }

            #memory-link-dialog .link-column{
                gap:12px;
            }
        }
        </style>

        <h2>기억의 회랑</h2>

        <p>
            사람은 떠나도 물건은 기억한다.<br>
            각자의 기억을 올바르게 이어라.
        </p>

        <div class="link-board">
            <div class="link-column persons"></div>

            <svg class="link-lines"
                aria-hidden="true">
            </svg>

            <div class="link-column objects"></div>
        </div>

        <div class="link-description"
             aria-live="polite">
            왼쪽의 사람을 선택하고 관련된 물건을 찾아보자.
        </div>

        <div class="link-actions">

            <button type="button" class="link-reset">
                초기화
            </button>

            <button type="button" class="link-confirm">
                기억 연결
            </button>

            <button type="button" class="link-close">
                닫기
            </button>

        </div>
    `;

    const left=d.querySelector(".persons");
    const right=d.querySelector(".objects");

    const svg=d.querySelector(".link-lines");

    const description=d.querySelector(
        ".link-description"
    );

    const confirm=d.querySelector(".link-confirm");

    const peopleButtons={};
    const objectButtons={};

    let selected=null;
    let links={};

    function draw(){
        if(!d.open)return;

        svg.replaceChildren();

        const bounds=svg.getBoundingClientRect();

        if(!bounds.width||!bounds.height)return;

        svg.setAttribute(
            "viewBox",
            "0 0 "+bounds.width+" "+bounds.height
        );

        for(const [person,item] of Object.entries(links)){
            const a=peopleButtons[person]
                .getBoundingClientRect();

            const b=objectButtons[item]
                .getBoundingClientRect();

            const line=document.createElementNS(
                "http://www.w3.org/2000/svg",
                "line"
            );

            line.setAttribute("x1","0");
            line.setAttribute("x2",String(bounds.width));

            line.setAttribute(
                "y1",
                String(a.top+a.height/2-bounds.top)
            );

            line.setAttribute(
                "y2",
                String(b.top+b.height/2-bounds.top)
            );

            line.setAttribute("stroke","#90e3d0");
            line.setAttribute("stroke-width","2");
            line.setAttribute("stroke-linecap","round");

            svg.appendChild(line);
        }
    }

    function refresh(){
        for(const [id,b] of Object.entries(peopleButtons)){
            b.classList.toggle(
                "selected",
                selected===id
            );

            b.classList.toggle(
                "connected",
                Boolean(links[id]) &&
                selected!==id
            );

            b.setAttribute(
                "aria-pressed",
                String(selected===id)
            );
        }

        for(const [id,b] of Object.entries(objectButtons)){
            b.classList.toggle(
                "connected",
                Object.values(links).includes(id)
            );
        }

        confirm.disabled=Object.keys(links).length!==3;

        requestAnimationFrame(draw);
    }

    for(const person of memories){
        const b=document.createElement("button");

        b.type="button";
        b.textContent=person.name;

        b.onclick=()=>{
            selected=person.id;

            description.textContent=
                person.name+" — "+person.description;

            refresh();
        };

        peopleButtons[person.id]=b;

        left.appendChild(b);
    }

    for(const item of traces){
        const b=document.createElement("button");

        b.type="button";
        b.textContent=item.name;

        b.onclick=()=>{
            if(!selected){
                description.textContent=
                    item.name+" — "+item.description;

                return;
            }

            for(const [person,value] of Object.entries(links)){
                if(value===item.id){
                    delete links[person];
                }
            }

            links[selected]=item.id;

            const person=memories.find(
                m=>m.id===selected
            );

            description.textContent=
                person.name+" ↔ "+item.name;

            selected=null;

            refresh();
        };

        objectButtons[item.id]=b;

        right.appendChild(b);
    }

    d.querySelector(".link-reset").onclick=()=>{
        links={};

        selected=null;

        description.textContent=
            "모든 연결이 사라졌다.";

        refresh();
    };

    confirm.onclick=()=>{
        if(solveMemoryHall(s,links)){
            d.close();

            engine.render();

            engine.showMessage(
                "기둥이 하나씩 빛나기 시작했다. 수면 위로 잊혀진 기억이 떠오른다.",
                8000
            );

            return;
        }

        description.textContent=
            "기억이 서로 어긋난다. 각자가 남긴 이야기를 다시 살펴보자.";
    };

    d.querySelector(".link-close").onclick=()=>{
        d.close();
    };

    d.addEventListener("keydown",e=>{
        e.stopPropagation();

        if(e.key==="Escape"){
            e.preventDefault();
            d.close();
        }
    });

    const observer=new ResizeObserver(draw);

    d.addEventListener("close",()=>{
        observer.disconnect();
        d.remove();
    },{once:true});

    document.body.appendChild(d);

    d.showModal();

    observer.observe(d.querySelector(".link-board"));

    refresh();
}
