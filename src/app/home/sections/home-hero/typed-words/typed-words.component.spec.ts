import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { TypedWordsComponent } from './typed-words.component';

describe('TypedWordsComponent', () => {
  let fixture: ComponentFixture<TypedWordsComponent>;
  const show = (...words: string[]) => {
    fixture.componentRef.setInput('words', words);
    fixture.detectChanges();
  };
  const text = () => fixture.componentInstance.text();
  const motion = (reduced: boolean) =>
    spyOn(window, 'matchMedia').and.returnValue({ matches: reduced } as MediaQueryList);

  it('types a phrase, erases it and goes on to the next one', fakeAsync(() => {
    motion(false);
    fixture = TestBed.createComponent(TypedWordsComponent);
    show('Hi', 'Yo');
    expect(text()).toBe('H');
    tick(100);
    expect(text()).toBe('Hi');
    tick(999);
    expect(text()).toBe('Hi');
    tick(1);
    expect(text()).toBe('H');
    tick(50);
    expect(text()).toBe('');
    tick(100);
    expect(text()).toBe('Y');
    fixture.destroy();
  }));

  it('starts again with new phrases, dropping the old timer', fakeAsync(() => {
    motion(false);
    fixture = TestBed.createComponent(TypedWordsComponent);
    show('Frontend');
    tick(50);
    show('مهندس');
    expect(text()).toBe('م');
    tick(99);
    expect(text()).toBe('م');
    tick(1);
    expect(text()).toBe('مه');
    // fakeAsync fails the test if a timer outlives the component.
    fixture.destroy();
  }));

  it('shows the first phrase whole to visitors who ask for less motion', () => {
    motion(true);
    fixture = TestBed.createComponent(TypedWordsComponent);
    show('Frontend', 'Angular');
    expect(text()).toBe('Frontend');
    fixture.destroy();
  });
});
