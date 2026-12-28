import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  inject,
  viewChild,
} from '@angular/core';
import { BACKDROP_SETTINGS } from '../../data/backdrop.data';
import { CORNER_COUNT, FRAGMENT_SHADER, MIDDLE_COUNT, VERTEX_SHADER } from './backdrop.shader';
import { DIE_HEIGHT, DIE_WIDTH, drawI386Die } from './i386-die';

/** Highest canvas resolution, relative to CSS pixels. More looks the same and costs more. */
const MAX_PIXEL_RATIO = 1.5;
/** Smallest and largest width to draw the chip at, in pixels */
const MIN_DIE_PIXELS = 1400;
const MAX_DIE_PIXELS = 3000;
/** How much taller than the page the chip is, which leaves room to scroll down it */
const DIE_OVERSCAN = 1.2;
/** How much of the remaining distance the chip covers per 1/60 s when the page scrolls */
const SCROLL_EASING = 0.08;
/** The animation starts partway in, where the folds are already well formed */
const START_TIME = 40;

/**
 * Animated page background: an Intel i386 chip seen through a drifting aurora.
 * The look is set in `data/backdrop.data.ts`.
 */
@Component({
  selector: 'app-backdrop',
  standalone: true,
  template: '<canvas #canvas></canvas>',
  styleUrl: './backdrop.component.scss',
  host: { 'aria-hidden': 'true' },
})
export class BackdropComponent implements AfterViewInit, OnDestroy {
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly zone = inject(NgZone);
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private readonly listeners = new AbortController();

  private gl: WebGL2RenderingContext | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private dieTexture: WebGLTexture | null = null;
  private diePixels = 0;

  private width = 1;
  private height = 1;
  private pixelRatio = 1;

  private time = START_TIME;
  private driftTime = START_TIME;
  private churnTime = START_TIME;
  private scrolled = 0;
  private lastFrame = 0;
  private frameRequest = 0;
  private startTimer = 0;

  ngAfterViewInit() {
    // Outside Angular, so that each frame doesn't trigger change detection
    this.zone.runOutsideAngular(() => {
      // Drawing the chip takes a moment, so let the page appear first
      this.startTimer = window.setTimeout(() => this.start(), 50);
    });
  }

  ngOnDestroy() {
    clearTimeout(this.startTimer);
    cancelAnimationFrame(this.frameRequest);
    this.listeners.abort();
  }

  private start() {
    const canvas = this.canvasRef().nativeElement;
    this.gl = canvas.getContext('webgl2', { antialias: false });
    // Without WebGL, the page keeps its plain gradient
    if (!this.gl || !this.setUp()) return;

    const { signal } = this.listeners;
    window.addEventListener('resize', () => this.resize(), { signal });
    window.addEventListener('scroll', () => this.reducedMotion.matches && this.draw(0), {
      signal,
      passive: true,
    });
    this.reducedMotion.addEventListener('change', () => this.play(), { signal });
    canvas.addEventListener(
      'webglcontextlost',
      (event) => {
        event.preventDefault();
        cancelAnimationFrame(this.frameRequest);
      },
      { signal },
    );
    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        // The old texture went with the old context
        this.dieTexture = null;
        this.diePixels = 0;
        if (this.setUp()) this.play();
      },
      { signal },
    );

    this.play();
    canvas.classList.add('is-ready');
  }

  /** Builds the shader and the chip. Returns whether it worked. */
  private setUp(): boolean {
    const gl = this.gl!;
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX_SHADER],
      [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Backdrop shader failed:', gl.getProgramInfoLog(program));
      return false;
    }

    gl.useProgram(program);
    for (const name of [
      'uSize', 'uPixelRatio', 'uView', 'uTime', 'uCorners', 'uMiddles', 'uMiddleAxis',
    ]) {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    }
    this.resize();
    return true;
  }

  private resize() {
    const gl = this.gl!;
    if (gl.isContextLost()) return;
    const canvas = this.canvasRef().nativeElement;
    this.width = canvas.clientWidth || 1;
    this.height = canvas.clientHeight || 1;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    canvas.width = Math.round(this.width * this.pixelRatio);
    canvas.height = Math.round(this.height * this.pixelRatio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    this.updateDieTexture();
    this.draw(0);
  }

  /** Draws the chip once at a size that suits the screen, and again only if it gets much larger */
  private updateDieTexture() {
    const gl = this.gl!;
    const wanted = Math.round(
      Math.min(
        gl.getParameter(gl.MAX_TEXTURE_SIZE) * (DIE_WIDTH / DIE_HEIGHT),
        MAX_DIE_PIXELS,
        Math.max(MIN_DIE_PIXELS, DIE_WIDTH * this.dieScale() * this.pixelRatio),
      ),
    );
    if (this.diePixels >= wanted * 0.8) return;
    this.diePixels = wanted;

    gl.deleteTexture(this.dieTexture);
    this.dieTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.dieTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, drawI386Die(wanted));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  /** CSS pixels per unit of the chip drawing, so that it always covers the page */
  private dieScale(): number {
    const cover = Math.max(this.width / DIE_WIDTH, (this.height * DIE_OVERSCAN) / DIE_HEIGHT);
    return cover * 1.03 * BACKDROP_SETTINGS.zoom;
  }

  /** Runs the animation, or shows a still image to people who prefer reduced motion */
  private play() {
    cancelAnimationFrame(this.frameRequest);
    if (this.reducedMotion.matches) {
      this.draw(0);
      return;
    }
    this.lastFrame = performance.now();
    const frame = (now: number) => {
      const seconds = Math.min((now - this.lastFrame) / 1000, 0.05);
      this.lastFrame = now;
      this.draw(seconds);
      this.frameRequest = requestAnimationFrame(frame);
    };
    this.frameRequest = requestAnimationFrame(frame);
  }

  private draw(seconds: number) {
    const gl = this.gl!;
    const settings = BACKDROP_SETTINGS;
    const step = seconds * settings.speed;
    this.time += step;
    this.driftTime += step * settings.drift;
    this.churnTime += step * settings.churn;

    // Scrolling the page from top to bottom travels down the chip
    const scrollRange = document.documentElement.scrollHeight - this.height;
    const target = scrollRange > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollRange)) : 0;
    const easing = this.reducedMotion.matches ? 1 : 1 - (1 - SCROLL_EASING) ** (seconds * 60);
    this.scrolled += (target - this.scrolled) * easing;

    const scale = this.dieScale();
    const spareWidth = DIE_WIDTH * scale - this.width;
    const restingX = spareWidth * settings.position;
    const left = Math.max(0, Math.min(spareWidth, restingX + 18 * Math.sin(this.time * 0.05)));
    const top = (DIE_HEIGHT * scale - this.height) * this.scrolled;
    const light = this.placeLight(DIE_HEIGHT * scale, restingX - left, -top);

    const { uniforms } = this;
    gl.uniform2f(uniforms['uSize'], this.width, this.height);
    gl.uniform1f(uniforms['uPixelRatio'], this.pixelRatio);
    gl.uniform3f(uniforms['uView'], -left, -top, scale);
    gl.uniform2f(uniforms['uTime'], this.driftTime, this.churnTime);
    gl.uniform4fv(uniforms['uCorners'], light.corners);
    gl.uniform4fv(uniforms['uMiddles'], light.middles);
    gl.uniform2fv(uniforms['uMiddleAxis'], light.middleAxis);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /**
   * Places the bright areas: one at the upper right and one at the lower left of each screenful,
   * with a diagonal band between them. They repeat down the chip and move with it.
   */
  private placeLight(dieHeight: number, x: number, y: number) {
    const { width: w, height: h, time: t } = this;
    const { cornerSize, middleWidth } = BACKDROP_SETTINGS;
    const base = Math.max(w, 700);
    const spacing = Math.max(h * 1.25, dieHeight / MIDDLE_COUNT);

    const corners = [
      w * 0.42 + Math.sin(t * 0.07 + 2) * w * 0.2 + x,
      -40 + Math.sin(t * 0.1) * 50 + y,
      Math.min(base * 0.5, 620) * cornerSize,
      0.5,
    ];
    for (let i = 0; i < (CORNER_COUNT - 1) / 2; i++) {
      corners.push(
        w - 40 + Math.sin(t * 0.11 + i * 1.7) * base * 0.09 + x,
        110 + i * spacing + Math.cos(t * 0.09 + i) * 70 + y,
        Math.min(base * 0.62, 820) * cornerSize,
        1,
        w * (i % 2 ? 0.3 : 0.1) + Math.sin(t * 0.06 + i) * 60 + x,
        h * 0.95 + i * spacing * 0.8 + Math.cos(t * 0.08 + i) * 60 + y,
        Math.min(base * 0.45, 560) * cornerSize,
        0.38,
      );
    }

    const right = { x: w - 40, y: 110 };
    const left = { x: w * 0.1, y: h * 0.95 };
    const distance = Math.hypot(right.x - left.x, right.y - left.y);
    const middles: number[] = [];
    for (let i = 0; i < MIDDLE_COUNT; i++) {
      middles.push(
        (right.x + left.x) / 2 + x,
        (right.y + left.y) / 2 + i * spacing * 0.9 + y,
        distance * 0.42 * middleWidth,
        distance * 0.75,
      );
    }
    const middleAxis = [(right.x - left.x) / distance, (right.y - left.y) / distance];
    return { corners, middles, middleAxis };
  }
}
