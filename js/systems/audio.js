export const soundProfiles = Object.freeze({
    coast: {
        frequency:650,
        resonance:0.7,
        level:0.18,
        speed:0.16,
        depth:0.06
    },
    forest: {
        frequency:950,
        resonance:0.5,
        level:0.10,
        speed:0.12,
        depth:0.04
    },
    village: {
        frequency:480,
        resonance:0.8,
        level:0.07,
        speed:0.09,
        depth:0.025
    },
    lighthouse: {
        frequency:800,
        resonance:0.8,
        level:0.13,
        speed:0.24,
        depth:0.04
    },
    cave: {
        frequency:420,
        resonance:2.0,
        level:0.06,
        speed:0.08,
        depth:0.02
    },
    garden: {
        frequency:1300,
        resonance:0.6,
        level:0.05,
        speed:0.10,
        depth:0.015
    },
    temple: {
        frequency:240,
        resonance:1.5,
        level:0.07,
        speed:0.06,
        depth:0.02
    },
    waterway: {
        frequency:1700,
        resonance:0.5,
        level:0.12,
        speed:0.30,
        depth:0.035
    },
    starlight: {
        frequency:380,
        resonance:2.0,
        level:0.045,
        speed:0.05,
        depth:0.015
    }
});

export const soundEffects = Object.freeze({
    click:[440],
    move:[220,330],
    collect:[523.25,659.25,783.99],
    clue:[392,523.25],
    solve:[523.25,659.25,783.99,1046.50],
    locked:[196,146.83],
    combine:[392,523.25,659.25],
    environment:[261.63,392,523.25],
    ending:[261.63,329.63,392,523.25]
});

export function clampVolume(value,fallback=0.5) {
    if (
        typeof value !== "number" ||
        !Number.isFinite(value)
    ) {
        return fallback;
    }

    return Math.max(0,Math.min(1,value));
}

export function getSoundProfile(scene) {
    const id = typeof scene === "string"
        ? scene
        : scene?.id ?? "";

    const region = scene?.region ?? "";

    if (
        /^(cloud_altar|starlight_|last_shore|moon_clock|memory_bridge)/.test(id)
    ) return "starlight";

    if (
        /^(secret_passage|forgotten_floodgate|rain_garden|waterfall_)/.test(id)
    ) return "waterway";

    if (
        /^(memory_stairs|memory_hall|keeper_|name_wall|bell_room)/.test(id)
    ) return "temple";

    if (
        /^(memory_archive|forgotten_home)/.test(id)
    ) return "village";

    if (
        /^(mist_|greenhouse_|ancient_tree|valley_|wind_tower)/.test(id)
    ) return "forest";

    if (
        /^(beach_|pier_|boat_|wreck)/.test(id) ||
        ["beach","pier"].includes(region)
    ) return "coast";

    if (
        id.startsWith("lighthouse") ||
        region==="lighthouse"
    ) return "lighthouse";

    if (
        id.startsWith("cave") ||
        region==="cave"
    ) return "cave";

    if (
        id.startsWith("garden") ||
        region==="garden"
    ) return "garden";

    if (
        id.startsWith("village") ||
        region==="village"
    ) return "village";

    if (
        /^(temple|sunken)/.test(id) ||
        ["temple","sunken-temple"].includes(region)
    ) return "temple";

    return "forest";
}

export class IslandAudio {
    constructor() {
        this.context = null;
        this.master = null;
        this.ambience = null;
        this.effects = null;
        this.music = null;
        this.noiseBuffer = null;
        this.active = null;
        this.profile = null;
        this.pendingScene = null;
        this.pendingEnvironment = {};
        this.muted = false;

        this.settings = {
            musicVolume:0.6,
            ambienceVolume:0.8,
            effectsVolume:0.8
        };
    }

    async unlock() {
        const AudioContext =
            globalThis.AudioContext ??
            globalThis.webkitAudioContext;

        if (!AudioContext) return false;

        try {
            if (!this.context) {
                const ctx = new AudioContext();

                this.context = ctx;

                this.master = ctx.createGain();
                this.ambience = ctx.createGain();
                this.effects = ctx.createGain();
                this.music = ctx.createGain();

                this.ambience.connect(this.master);
                this.effects.connect(this.master);
                this.music.connect(this.master);

                const limiter =
                    ctx.createDynamicsCompressor();

                this.master.connect(limiter);
                limiter.connect(ctx.destination);

                this.applySettings();
            }

            if (this.context.state === "suspended") {
                await this.context.resume();
            }

            if (this.pendingScene) {
                this.setScene(
                    this.pendingScene,
                    this.pendingEnvironment
                );
            }

            return this.context.state==="running";

        } catch {
            return false;
        }
    }

    setSettings(settings={}) {
        for (const key of Object.keys(this.settings)) {
            if (key in settings) {
                this.settings[key] = clampVolume(
                    settings[key],
                    this.settings[key]
                );
            }
        }

        this.applySettings();

        return {...this.settings};
    }

    applySettings() {
        if (!this.context) return;

        const t = this.context.currentTime;

        this.master.gain.setTargetAtTime(
            this.muted ? 0 : 0.65,t,0.1
        );

        this.ambience.gain.setTargetAtTime(
            this.settings.ambienceVolume,t,0.1
        );

        this.effects.gain.setTargetAtTime(
            this.settings.effectsVolume,t,0.1
        );

        this.music.gain.setTargetAtTime(
            this.settings.musicVolume,t,0.1
        );
    }

    setMuted(value) {
        this.muted = Boolean(value);
        this.applySettings();
    }

    createNoise() {
        if (this.noiseBuffer) {
            return this.noiseBuffer;
        }

        const ctx = this.context;

        const buffer = ctx.createBuffer(
            1,
            ctx.sampleRate * 4,
            ctx.sampleRate
        );

        const data = buffer.getChannelData(0);

        let last = 0;

        for (let i=0;i<data.length;i++) {
            const white = Math.random()*2-1;

            last = (last+0.025*white)/1.025;

            data[i] = last*3.2;
        }

        this.noiseBuffer = buffer;

        return buffer;
    }

    setScene(scene,environment={}) {
        this.pendingScene = scene;
        this.pendingEnvironment = {...environment};

        if (!this.context ||
            this.context.state!=="running") {
            return false;
        }

        const profile = getSoundProfile(scene);

        const night =
            environment.timeOfDay==="night";

        const high =
            environment.tide==="high";

        const key =
            profile+":"+night+":"+high;

        if (key===this.profile && this.active) {
            return true;
        }

        this.stopAmbience();

        const ctx = this.context;
        const p = soundProfiles[profile];
        const now = ctx.currentTime;

        const noise = ctx.createBufferSource();

        noise.buffer = this.createNoise();
        noise.loop = true;

        const filter = ctx.createBiquadFilter();

        filter.type = "lowpass";

        filter.frequency.value =
            p.frequency*(night ? 0.72 : 1);

        filter.Q.value = p.resonance;

        const gain = ctx.createGain();

        gain.gain.value = p.level *
            (profile==="coast" && high ? 1.3 : 1);

        const fade = ctx.createGain();

        fade.gain.setValueAtTime(0,now);

        fade.gain.linearRampToValueAtTime(
            1,now+1.2
        );

        const lfo = ctx.createOscillator();

        lfo.frequency.value = p.speed;

        const depth = ctx.createGain();

        depth.gain.value = p.depth;

        lfo.connect(depth);
        depth.connect(gain.gain);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(fade);
        fade.connect(this.ambience);

        noise.start();
        lfo.start();

        this.active = {
            noise,
            filter,
            gain,
            fade,
            lfo,
            depth
        };

        this.profile = key;

        return true;
    }

    stopAmbience() {
        if (!this.active || !this.context) return;

        const a = this.active;
        const t = this.context.currentTime;

        a.fade.gain.cancelScheduledValues(t);

        a.fade.gain.setValueAtTime(
            a.fade.gain.value,t
        );

        a.fade.gain.linearRampToValueAtTime(
            0,t+0.5
        );

        a.noise.stop(t+0.6);
        a.lfo.stop(t+0.6);

        a.noise.onended = () => {
            for (const node of Object.values(a)) {
                try {
                    node.disconnect();
                } catch {}
            }
        };

        this.active = null;
        this.profile = null;
    }

    play(name) {
        if (!Object.hasOwn(soundEffects,name)) {
            return false;
        }

        if (
            !this.context ||
            this.context.state!=="running" ||
            this.muted
        ) {
            return false;
        }

        const ctx = this.context;
        const notes = soundEffects[name];

        notes.forEach((frequency,index)=>{
            const oscillator =
                ctx.createOscillator();

            const gain = ctx.createGain();

            const start =
                ctx.currentTime+index*0.11;

            const duration =
                name==="ending" ? 0.8 : 0.28;

            oscillator.type = "sine";
            oscillator.frequency.value = frequency;

            gain.gain.setValueAtTime(
                0.0001,start
            );

            gain.gain.exponentialRampToValueAtTime(
                0.075,start+0.025
            );

            gain.gain.exponentialRampToValueAtTime(
                0.0001,start+duration
            );

            oscillator.connect(gain);
            gain.connect(this.effects);

            oscillator.start(start);
            oscillator.stop(start+duration+0.01);

            oscillator.onended = () => {
                oscillator.disconnect();
                gain.disconnect();
            };
        });

        return true;
    }

    stop() {
        this.pendingScene = null;
        this.stopAmbience();
    }
}

export const islandAudio = new IslandAudio();