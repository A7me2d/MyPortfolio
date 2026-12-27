import { Component } from '@angular/core';

/** Decorative falling meteors behind the top of a page. The parent needs `relative`. */
@Component({
  selector: 'app-meteors',
  standalone: true,
  host: { class: 'contents' },
  template: `
    <div class="meteors-container pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden="true">
      @for (meteor of meteors; track meteor.left) {
      <span
        class="absolute -top-[5px] h-px w-px animate-meteor rounded-full bg-slate-400 before:absolute before:left-0 before:top-0 before:h-px before:w-[50px] before:bg-gradient-to-r before:from-slate-400 before:to-transparent before:content-['']"
        [style.left.px]="meteor.left" [style.--meteor-time]="meteor.time + 's'" [style.--meteor-delay]="meteor.delay + 's'"></span>
      }
    </div>
  `
})
export class MeteorsComponent {
  readonly meteors = [
    { left: 199, delay: 0.65, time: 2 },
    { left: 857, delay: 0.54, time: 8 },
    { left: 1161, delay: 1.13, time: 2 },
    { left: 351, delay: 1.07, time: 4 },
    { left: 1048, delay: 0.64, time: 8 },
    { left: 1142, delay: 0.93, time: 2 },
    { left: 554, delay: 0.95, time: 6 },
    { left: 862, delay: 1.06, time: 7 },
    { left: 1356, delay: 1.05, time: 8 },
    { left: 1270, delay: 1.01, time: 6 }
  ];
}
