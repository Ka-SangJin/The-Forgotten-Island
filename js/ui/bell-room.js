
import {gameState} from "../core/state.js";

import {
    initialGears,
    rotateGear,
    drainBellRoom,
    collectClapper,
    installClapper,
    ringBell
} from "../systems/bell-room.js";

export function handleBellRoom(engine,id){
    const s=gameState;

    if(
        engine.transitioning ||
        engine.isPanelOpen() ||
        document.querySelector("dialog[open]")
    ){
        return;
    }

    if(id==="bell_gate"){
        if(s.flags.bellDrained){
            return engine.showMessage(
                "수문이 완전히 열려 있다. 물은 더 이상 차오르지 않는다."
            );
        }

        return openBellGate(engine);
    }

    if(id==="bell_chest"){
        if(collectClapper(s)){
            engine.render();

            return engine.showMessage(
                "석조 상자에서 청동 종의 추를 발견했다.",
                6500
            );
        }

        return engine.showMessage(
            "상자 안쪽에 작은 글씨가 새겨져 있다. ‘잊힌 이름을 위한 마지막 울림.’"
        );
    }

    if(id==="bell_body"){
        if(!s.flags.bellDrained){
            return engine.showMessage(
                "돌길이 물에 잠겨 종 아래까지 접근할 수 없다."
            );
        }

        if(s.flags.clapperInstalled){
            return engine.showMessage(
                "청동 추가 단단히 고정되어 있다. 이제 밧줄을 당길 수 있다."
            );
        }

        if(!s.inventory.includes("bell_clapper")){
            return engine.showMessage(
                "종 안쪽이 비어 있다. 무언가를 매달았던 고리만 남았다."
            );
        }

        if(installClapper(s)){
            engine.render();

            return engine.showMessage(
                "청동 추를 종 안쪽에 장착했다. 밧줄이 팽팽해졌다.",
                7000
            );
        }

        return engine.showMessage(
            "청동 종의 추를 선택하고 종을 다시 조사하자."
        );
    }

    if(id==="bell_rope"){
        if(s.flags.bellRung){
            return engine.readClue("bell_memory");
        }

        if(!s.flags.clapperInstalled){
            return engine.showMessage(
                "밧줄을 당겼지만 아무 소리도 나지 않았다."
            );
        }

        if(ringBell(s)){
            engine.render();

            return engine.readClue("bell_memory");
        }
    }
}

function openBellGate(engine){
    const s=gameState;

    let gears=[...initialGears];

    let turns=[0,0,0];

    const d=document.createElement("dialog");

    d.id="bell-gate-dialog";

    d.setAttribute(
        "aria-label",
        "청동 수문 장치"
    );

    d.innerHTML=`
        <style>
        #bell-gate-dialog::backdrop{
            background:#020e14e8;
            backdrop-filter:blur(6px);
        }

        #bell-gate-dialog{
            width:min(94vw,580px);
            max-height:94dvh;
            overflow:auto;
            box-sizing:border-box;
            border:1px solid #a08b5c;
            border-radius:16px;
            color:#eadebd;
            padding:25px 18px;
            text-align:center;
            background:
                radial-gradient(
                    ellipse at top,
                    #2d4947,
                    #0a1a20 85%
                );
            box-shadow:0 20px 100px #000a;
        }

        #bell-gate-dialog h2{
            font-family:serif;
            font-size:23px;
            letter-spacing:4px;
            margin:0 0 15px;
        }

        #bell-gate-dialog p{
            font-size:14px;
            line-height:1.8;
        }

        #bell-gate-dialog button{
            color:#efdfb7;
            background:#152c31;
            border:1px solid #998355;
            border-radius:7px;
            padding:11px 19px;
            cursor:pointer;
            font:inherit;
            touch-action:manipulation;
        }

        #bell-gate-dialog .gear-row{
            display:flex;
            align-items:center;
            justify-content:center;
            gap:clamp(5px,3vw,22px);
            margin:30px 0 24px;
        }

        #bell-gate-dialog .gear-unit{
            display:flex;
            flex-direction:column;
            align-items:center;
            gap:10px;
        }

        #bell-gate-dialog .gear-target{
            color:#bcefe6;
            font-size:20px;
            text-shadow:0 0 10px #6bcfbf;
        }

        #bell-gate-dialog .gear{
            position:relative;
            width:clamp(68px,22vw,125px);
            aspect-ratio:1;
            border-radius:50%;
            padding:0;
            border:4px double #b99a60;

            background:
                radial-gradient(
                    circle,
                    #162729 12%,
                    #987740 14%,
                    #3f4134 27%,
                    #997844 30%,
                    #5f5334 48%,
                    #a3874e 55%,
                    #262e2a 70%
                );

            box-shadow:
                inset 0 0 15px #000c,
                0 6px 15px #0008;
        }

        #bell-gate-dialog .gear:focus-visible{
            outline:2px solid #b8fff4;
            outline-offset:4px;
        }

        #bell-gate-dialog .gear-pointer{
            position:absolute;
            inset:0;
            display:flex;
            justify-content:center;
            align-items:flex-start;
            font-size:clamp(17px,5vw,29px);
            color:#ffe6a5;
            text-shadow:0 0 8px #ffcf69;
            transition:transform .32s ease;
            pointer-events:none;
        }

        #bell-gate-dialog .gear.aligned{
            border-color:#9be5d4;
            box-shadow:
                0 0 18px #75d4c275,
                inset 0 0 16px #102d28;
        }

        #bell-gate-dialog .gear-label{
            font-size:13px;
            color:#c8b98e;
        }

        #bell-gate-dialog .gate-status{
            color:#a5e0d6;
            min-height:28px;
            margin:12px 0;
            font-size:14px;
        }

        #bell-gate-dialog .gate-actions{
            display:flex;
            justify-content:center;
            flex-wrap:wrap;
            gap:10px;
        }

        #bell-gate-dialog .water-track{
            width:90%;
            height:7px;
            background:#071419;
            border:1px solid #537d7b;
            border-radius:10px;
            margin:15px auto;
            overflow:hidden;
        }

        #bell-gate-dialog .water-level{
            width:100%;
            height:100%;
            background:linear-gradient(
                90deg,#286a7c,#78d9d0
            );
            transition:width 1.4s ease;
        }

        @media(prefers-reduced-motion:reduce){
            #bell-gate-dialog .gear-pointer,
            #bell-gate-dialog .water-level{
                transition:none;
            }
        }
        </style>

        <h2>청동 수문 장치</h2>

        <p>
            세 개의 물길이 하나를 향할 때<br>
            잠들었던 바닥이 드러나리라.
        </p>

        <div class="gear-row"></div>

        <p>
            장치를 돌리면 인접한 장치도 함께 회전한다.<br>
            모든 바늘을 위쪽 표시와 일치시키자.
        </p>

        <div class="water-track">
            <div class="water-level"></div>
        </div>

        <div class="gate-status"
             aria-live="polite">
            수문이 잠겨 있다.
        </div>

        <div class="gate-actions">
            <button type="button" class="gate-reset">
                초기화
            </button>

            <button type="button" class="gate-open">
                수문 개방
            </button>

            <button type="button" class="gate-close">
                닫기
            </button>
        </div>
    `;

    const row=d.querySelector(".gear-row");
    const status=d.querySelector(".gate-status");
    const reset=d.querySelector(".gate-reset");
    const open=d.querySelector(".gate-open");

    const buttons=[];

    let solved=false;

    const names=["왼쪽","중앙","오른쪽"];

    const directions=[
        "위","오른쪽","아래","왼쪽"
    ];

    function render(){
        buttons.forEach((b,i)=>{
            const pointer=b.querySelector(
                ".gear-pointer"
            );

            pointer.style.transform=
                "rotate("+
                (initialGears[i]+turns[i])*90+
                "deg)";

            b.classList.toggle(
                "aligned",
                gears[i]===0
            );

            b.setAttribute(
                "aria-label",
                names[i]+" 장치, 현재 방향 "+
                directions[gears[i]]
            );
        });

        const count=gears.filter(v=>v===0).length;

        status.textContent=
            "정렬된 장치 "+count+" / 3";
    }

    for(let i=0;i<3;i++){
        const unit=document.createElement("div");

        unit.className="gear-unit";

        unit.innerHTML=
            '<span class="gear-target">▼</span>'+
            '<button type="button" class="gear">'+
            '<span class="gear-pointer">▲</span>'+
            '</button>'+
            '<span class="gear-label">'+
            names[i]+'</span>';

        const b=unit.querySelector("button");

        b.onclick=()=>{
            if(solved)return;

            gears=rotateGear(gears,i);

            for(let j=0;j<3;j++){
                if(Math.abs(i-j)<=1){
                    turns[j]++;
                }
            }

            render();
        };

        row.appendChild(unit);

        buttons.push(b);
    }

    reset.onclick=()=>{
        if(solved)return;

        gears=[...initialGears];
        turns=[0,0,0];

        render();
    };

    open.onclick=()=>{
        if(solved)return;

        if(!drainBellRoom(s,gears)){
            status.textContent=
                "톱니바퀴가 맞물리지 않는다.";

            return;
        }

        solved=true;

        buttons.forEach(b=>b.disabled=true);

        reset.disabled=true;
        open.disabled=true;

        status.textContent=
            "수문이 열리고 물이 빠져나간다.";

        d.querySelector(".water-level").style.width="0%";

        engine.render();

        setTimeout(()=>{
            if(d.open)d.close();

            if(
                gameState===s &&
                s.currentScene==="bell_room" &&
                !document.getElementById("game-screen").hidden
            ){
                engine.showMessage(
                    "물이 빠진 자리에서 오래된 상자가 모습을 드러냈다.",
                    7000
                );
            }
        },1500);
    };

    d.querySelector(".gate-close").onclick=()=>{
        d.close();
    };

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

    render();

    d.showModal();
}
