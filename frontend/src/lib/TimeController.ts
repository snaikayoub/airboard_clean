// src/lib/TimeController.ts

/**
 * TimeController
 * ----------------
 * Source de vérité UNIQUE pour la gestion du temps.
 *
 * - Ne dépend PAS de React
 * - Ne dépend PAS de Leaflet
 * - Ne connaît PAS GP2, météo, vent, etc.
 * - Gère uniquement :
 *    - une liste d'instants (frames)
 *    - un index courant
 *    - la navigation temporelle
 */

export interface TimeFrame<T = unknown> {
    time: number; // timestamp (ms)
    payload: T;   // données associées à cet instant
}

export class TimeController<T = unknown> {
    private frames: TimeFrame<T>[];
    private index: number;

    constructor(frames: TimeFrame<T>[], initialIndex?: number) {
        if (!frames || frames.length === 0) {
            throw new Error('TimeController requires at least one frame');
        }

        this.frames = frames;
        this.index =
            typeof initialIndex === 'number'
                ? this.clamp(initialIndex)
                : frames.length - 1; // par défaut : dernier instant
    }

    /* ===================== GETTERS ===================== */

    get current(): TimeFrame<T> {
        return this.frames[this.index];
    }

    get currentIndex(): number {
        return this.index;
    }

    get length(): number {
        return this.frames.length;
    }

    get isFirst(): boolean {
        return this.index === 0;
    }

    get isLast(): boolean {
        return this.index === this.frames.length - 1;
    }

    /* ===================== NAVIGATION ===================== */

    setIndex(index: number): void {
        this.index = this.clamp(index);
    }

    next(): void {
        if (!this.isLast) {
            this.index++;
        }
    }

    previous(): void {
        if (!this.isFirst) {
            this.index--;
        }
    }

    goToStart(): void {
        this.index = 0;
    }

    goToEnd(): void {
        this.index = this.frames.length - 1;
    }

    /* ===================== UTILS ===================== */

    private clamp(index: number): number {
        return Math.max(0, Math.min(this.frames.length - 1, index));
    }
}
