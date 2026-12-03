import { Directive, ElementRef, OnDestroy, OnInit, inject, input } from '@angular/core';

@Directive({ selector: '[appReveal]', standalone: true })
export class RevealDirective implements OnInit, OnDestroy {
  /** Dirección de entrada: up (por defecto), left, right o zoom */
  appReveal = input<string>('up');
  revealDelay = input(0);

  private readonly el = inject(ElementRef).nativeElement as HTMLElement;
  private io?: IntersectionObserver;

  ngOnInit(): void {
    const reducir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducir || typeof IntersectionObserver === 'undefined') return;

    const s = this.el.style;
    s.opacity = '0';
    s.transform = this.inicio();
    s.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)';
    s.transitionDelay = `${this.revealDelay()}ms`;
    s.willChange = 'opacity, transform';

    this.io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      s.opacity = '1';
      s.transform = 'none';
      this.io?.disconnect();
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    this.io.observe(this.el);
  }

  ngOnDestroy(): void {
    this.io?.disconnect();
  }

  private inicio(): string {
    switch (this.appReveal()) {
      case 'left': return 'translateX(-60px)';
      case 'right': return 'translateX(60px)';
      case 'zoom': return 'scale(0.92)';
      default: return 'translateY(40px)';
    }
  }
}