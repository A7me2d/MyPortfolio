import { Directive, computed, input } from '@angular/core';

const SHAPE = 'inline-flex min-h-12 items-center gap-2.5 rounded-full px-6 font-semibold no-underline transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-soft';

const LOOKS = {
  primary: 'bg-gradient-to-r from-accent to-accent-2 text-on-accent hover:brightness-110 rtl:bg-gradient-to-l',
  outline: 'border border-solid border-ink/30 bg-page/40 text-ink backdrop-blur hover:border-accent-soft hover:bg-accent/15'
};

/** The site's pill button: `<a appButton="primary">` for the main action, `outline` for the others. */
@Directive({ selector: 'a[appButton], button[appButton]', host: { '[class]': 'classes()' } })
export class ButtonDirective {
  readonly appButton = input.required<keyof typeof LOOKS>();
  protected readonly classes = computed(() => `${SHAPE} ${LOOKS[this.appButton()]}`);
}
