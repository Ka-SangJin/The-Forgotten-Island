import { getSoundProfile } from "./audio.js";

export const musicProfiles = Object.freeze({
    coast:{
        chords:[[48,55,62,64],[45,52,60,64]],
        interval:8
    },
    forest:{
        chords:[[50,57,60,64],[48,55,59,62]],
        interval:9
    },
    village:{
        chords:[[45,52,60,64],[43,50,57,62]],
        interval:10
    },
    lighthouse:{
        chords:[[48,55,60,67],[50,57,62,65]],
        interval:8
    },
    cave:{
        chords:[[38,45,52,57],[41,48,55,60]],
        interval:11
    },
    garden:{
        chords:[[53,60,64,67],[48,55,62,64]],
        interval:9
    },
    temple:{
        chords:[[36,43,50,55],[38,45,53,57]],
        interval:12
    },
    waterway:{
        chords:[[50,57,62,65],[53,60,64,69]],
        interval:8
    },
    starlight:{
        chords:[[48,55,64,71],[45,52,60,67]],
        interval:12
    }
});

export function midiToFrequency(note) {
    return 440*Math.pow(2,(note-69)/12);
}

export function getMusicProfile(scene,environment={}) {
    const id = getSoundProfile(scene);
    const profile = musicProfiles[id];

    const night = environment.timeOfDay==="night";

    return {
        id,
        key:id+":"+(night?"night":"day"),
        chords:profile.chords.map(chord=>
            chord.map(note=>note-(night?12:0))
        ),
        interval:profile.interval,
        brightness:night?550:1100
    };
}

export class IslandMusic {
    constructor(audio) {
        this.audio = audio;
        this.profile = null;
        this.timer = null;
        this.voices = new Set();
        this.index = 0;
    }

    setScene(scene,environment={}) {
        const next = getMusicProfile(
            scene,environment
        );

        if (next.key!==this.profile?.key) {
            this.stop();
            this.profile = next;
            this.index = 0;
        }

        return this.start();
    }

    start() {
        const ctx = this.audio.context;

        if (
            !ctx ||
            ctx.state!=="running" ||
            !this.audio.music ||
            !this.profile
        ) return false;

        if (this.timer!==null) return true;

        this.playChord();

        this.timer = setInterval(()=>{
            if (
                this.audio.context?.state==="running"
            ) {
                this.playChord();
            }
        },this.profile.interval*1000);

        return true;
    }

    playChord() {
        const ctx = this.audio.context;
        const p = this.profile;

        if (!ctx || !p) return false;

        const chord =
            p.chords[this.index%p.chords.length];

        this.index++;

        chord.forEach((note,i)=>{
            const oscillator = ctx.createOscillator();
            const filter = ctx.createBiquadFilter();
            const gain = ctx.createGain();

            const start = ctx.currentTime+i*0.22;
            const duration = p.interval+1.5;

            oscillator.type = "sine";
            oscillator.frequency.value =
                midiToFrequency(note);

            filter.type = "lowpass";
            filter.frequency.value = p.brightness;

            gain.gain.setValueAtTime(0,start);

            gain.gain.linearRampToValueAtTime(
                0.025,start+2.2
            );

            gain.gain.linearRampToValueAtTime(
                0.018,start+duration-2
            );

            gain.gain.linearRampToValueAtTime(
                0,start+duration
            );

            oscillator.connect(filter);
            filter.connect(gain);
            gain.connect(this.audio.music);

            const voice = {
                oscillator,filter,gain
            };

            this.voices.add(voice);

            oscillator.onended = ()=>{
                oscillator.disconnect();
                filter.disconnect();
                gain.disconnect();
                this.voices.delete(voice);
            };

            oscillator.start(start);
            oscillator.stop(start+duration+0.05);
        });

        return true;
    }

    stop() {
        if (this.timer!==null) {
            clearInterval(this.timer);
            this.timer = null;
        }

        const ctx = this.audio.context;

        if (!ctx) return;

        const now = ctx.currentTime;

        for (const voice of this.voices) {
            try {
                voice.gain.gain.cancelScheduledValues(now);

                voice.gain.gain.setTargetAtTime(
                    0,now,0.15
                );

                voice.oscillator.stop(now+0.8);
            } catch {}
        }

        this.voices.clear();
    }
}