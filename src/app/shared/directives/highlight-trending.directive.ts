import { Directive, ElementRef, Input, OnChanges, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appHighlightTrending]',
  standalone: true
})
export class HighlightTrendingDirective implements OnChanges {
  @Input({ required: true }) appHighlightTrending = false;

  constructor(
    private readonly el: ElementRef<HTMLElement>,
    private readonly renderer: Renderer2
  ) {}

  ngOnChanges(): void {
    const host = this.el.nativeElement;

    if (this.appHighlightTrending) {
      this.renderer.setStyle(host, 'border', '2px solid #f59e0b');
      this.renderer.setStyle(host, 'boxShadow', '0 0 0 4px rgba(245, 158, 11, 0.15)');
      this.renderer.setStyle(host, 'position', 'relative');

      if (!host.querySelector('.trending-badge')) {
        const badge = this.renderer.createElement('span');
        this.renderer.addClass(badge, 'trending-badge');
        const text = this.renderer.createText('Trending');
        this.renderer.appendChild(badge, text);
        this.renderer.appendChild(host, badge);
      }
    }
  }
}
