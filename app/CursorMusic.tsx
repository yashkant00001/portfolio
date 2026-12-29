"use client";

import { useEffect, useRef, useState } from "react";

// A pentatonic palette keeps overlapping gestures consonant.
const steps = [-12, -10, -8, -5, -3, 0, 2, 4, 7, 9, 12];
const clamp = (n: number) => Math.max(0, Math.min(1, n));
type Status = "off" | "loading" | "on" | "error";

function createInstrument() {
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = .45;
  master.connect(context.destination);
  let sample: AudioBuffer;
  let previous: { x: number; y: number; time: number } | undefined;
  let distance = 0, lastNote = -1;
  let closed = false;
  const abort = new AbortController();
  const voices = new Set<AudioBufferSourceNode>();

  function play(x: number, y: number, velocity: number) {
    const now = context.currentTime;
    const position = clamp(x / Math.max(1, window.innerWidth));
    const height = 1 - clamp(y / Math.max(1, window.innerHeight));
    const degree = Math.round(height * 7 + position * 3);
    const source = context.createBufferSource();
    source.buffer = sample;
    source.playbackRate.value = 2 ** (steps[degree] / 12);
    const envelope = context.createGain();
    const pan = context.createStereoPanner();
    pan.pan.value = (position - .5) * 1.35;
    const duration = Math.min(1.1, sample.duration / source.playbackRate.value);
    envelope.gain.setValueAtTime(0, now);
    envelope.gain.linearRampToValueAtTime(.33 + .17 * velocity, now + .02);
    envelope.gain.exponentialRampToValueAtTime(.001, now + duration - .01);
    source.connect(envelope).connect(pan).connect(master);
    source.onended = () => {
      voices.delete(source);
      source.disconnect();
      envelope.disconnect();
      pan.disconnect();
    };
    voices.add(source);
    source.start(now);
    source.stop(now + duration);
  }

  function move(e: PointerEvent) {
    if (closed || document.hidden || context.state !== "running" || !e.isPrimary) return;
    if (e.target instanceof Element && e.target.closest("input,textarea,select,button,[contenteditable]")) {
      reset();
      return;
    }
    const { clientX: x, clientY: y, timeStamp: time } = e;
    const prev = previous;
    previous = { x, y, time };
    if (!prev || time - prev.time > 220) {
      distance = 0;
      return;
    }
    const delta = Math.hypot(x - prev.x, y - prev.y);
    if (!delta) return;
    distance += delta;
    const velocity = clamp(delta / Math.max(8, time - prev.time) / 1.35);
    const delay = .36 - .21 * velocity;
    if (distance < 18 || context.currentTime - lastNote < delay) return;
    lastNote = context.currentTime;
    distance = 0;
    play(x, y, velocity);
  }

  function reset() {
    previous = undefined;
    distance = 0;
  }

  function quiet() {
    reset();
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(0, now, .009);
    for (const voice of voices) voice.stop(now + .045);
  }

  function focus() {
    if (document.hidden || closed) return;
    master.gain.setTargetAtTime(.45, context.currentTime, .025);
  }

  function visibility() {
    if (document.hidden) quiet();
    else focus();
  }

  async function start() {
    // Resume in the click handler, before the first asynchronous network wait.
    const [buffer] = await Promise.all([
      fetch("/glass.wav", { signal: abort.signal }).then(async response => {
        if (!response.ok) throw new Error("Sample unavailable");
        return context.decodeAudioData(await response.arrayBuffer());
      }),
      context.resume(),
    ]);
    if (closed) return;
    sample = buffer;
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointercancel", reset);
    document.documentElement.addEventListener("pointerleave", reset);
    window.addEventListener("blur", quiet);
    window.addEventListener("focus", focus);
    document.addEventListener("visibilitychange", visibility);
  }

  function stop() {
    if (closed) return;
    closed = true;
    abort.abort();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointercancel", reset);
    document.documentElement.removeEventListener("pointerleave", reset);
    window.removeEventListener("blur", quiet);
    window.removeEventListener("focus", focus);
    document.removeEventListener("visibilitychange", visibility);
    quiet();
    window.setTimeout(() => { void context.close().catch(() => {}); }, 65);
  }
  return { start, stop };
}

export default function CursorMusic() {
  const [status, setStatus] = useState<Status>("off");
  const instrument = useRef<ReturnType<typeof createInstrument> | null>(null);

  useEffect(() => () => {
    instrument.current?.stop();
    instrument.current = null;
  }, []);

  async function toggle() {
    if (instrument.current) {
      instrument.current.stop();
      instrument.current = null;
      setStatus("off");
      return;
    }
    let next: ReturnType<typeof createInstrument> | undefined;
    try {
      next = createInstrument();
      instrument.current = next;
      setStatus("loading");
      await next.start();
      if (instrument.current === next) setStatus("on");
    } catch {
      if (next && instrument.current !== next) return;
      next?.stop();
      instrument.current = null;
      setStatus("error");
    }
  }

  const on = status === "on";
  const label = status === "loading" ? "Loading…" : status === "error" ? "Retry audio" : on ? "Sound on" : "Sound off";
  return (
    <button type="button" className="cursor-sound" onClick={toggle}
      aria-label="Cursor music" aria-pressed={on} aria-busy={status === "loading"}
      title={on ? "Move the cursor to play notes. Click to mute." : "Enable music that follows your cursor"}>
      <span className="sound-bars" aria-hidden="true"><i/><i/><i/><i/><i/></span>
      <span aria-live="polite">{label}</span>
    </button>
  );
}
