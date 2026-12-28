export const TOUCH_THRESHOLD = 12;
export const SUPPRESSION_TIME = 450;

export function isDrag(
    startX,startY,endX,endY,
    threshold=TOUCH_THRESHOLD
) {
    return Math.hypot(
        endX-startX,
        endY-startY
    ) >= threshold;
}

export class TouchGuard {
    constructor() {
        this.active = null;
        this.blockUntil = 0;
    }

    begin(id,x,y) {
        this.blockUntil = 0;

        this.active = {
            id,x,y,dragged:false
        };
    }

    move(id,x,y) {
        if (this.active?.id!==id) {
            return false;
        }

        if (isDrag(
            this.active.x,
            this.active.y,
            x,y
        )) {
            this.active.dragged = true;
        }

        return this.active.dragged;
    }

    end(id,x,y,now=Date.now()) {
        if (this.active?.id!==id) {
            return false;
        }

        this.move(id,x,y);

        const dragged = this.active.dragged;

        this.active = null;

        if (dragged) {
            this.blockUntil =
                now+SUPPRESSION_TIME;
        }

        return dragged;
    }

    cancel(id,now=Date.now()) {
        if (this.active?.id!==id) {
            return false;
        }

        this.active = null;

        this.blockUntil =
            now+SUPPRESSION_TIME;

        return true;
    }

    shouldBlock(now=Date.now()) {
        return now<this.blockUntil;
    }

    reset() {
        this.active = null;
        this.blockUntil = 0;
    }
}

export function installMobileTouch() {
    if (typeof document==="undefined") {
        return false;
    }

    const inventory =
        document.getElementById("inventory-slots");

    if (
        !inventory ||
        inventory.dataset.touchGuardInstalled==="true"
    ) {
        return false;
    }

    inventory.dataset.touchGuardInstalled = "true";

    const guard = new TouchGuard();

    let lastTouch = -Infinity;

    inventory.addEventListener(
        "pointerdown",event=>{
            if (event.pointerType!=="touch") {
                guard.reset();
                lastTouch = -Infinity;
                return;
            }

            if (!event.isPrimary) return;

            lastTouch = Date.now();

            guard.begin(
                event.pointerId,
                event.clientX,
                event.clientY
            );
        },{passive:true}
    );

    window.addEventListener(
        "pointermove",event=>{
            guard.move(
                event.pointerId,
                event.clientX,
                event.clientY
            );
        },{passive:true}
    );

    window.addEventListener(
        "pointerup",event=>{
            guard.end(
                event.pointerId,
                event.clientX,
                event.clientY
            );
        },{passive:true}
    );

    window.addEventListener(
        "pointercancel",event=>{
            guard.cancel(event.pointerId);
        },{passive:true}
    );

    inventory.addEventListener(
        "click",event=>{
            if (
                event.detail!==0 &&
                guard.shouldBlock()
            ) {
                event.preventDefault();
                event.stopImmediatePropagation();
            }
        },true
    );

    inventory.addEventListener(
        "dblclick",event=>{
            if (Date.now()-lastTouch<1000) {
                event.preventDefault();
                event.stopImmediatePropagation();
            }
        },true
    );

    window.addEventListener(
        "orientationchange",()=>{
            if (guard.active) {
                guard.cancel(guard.active.id);
            }
        }
    );

    document.addEventListener(
        "visibilitychange",()=>{
            if (document.hidden) {
                guard.reset();
            }
        }
    );

    return true;
}