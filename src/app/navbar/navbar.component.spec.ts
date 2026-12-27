import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
  });

  it('locks the page behind the open menu and releases it on close', () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    const page = document.createElement('main');
    fixture.nativeElement.parentElement.append(page);
    fixture.detectChanges();

    fixture.componentInstance.toggleMobileMenu();
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(page.hasAttribute('inert')).toBeTrue();
    expect(fixture.nativeElement.hasAttribute('inert')).toBeFalse();

    fixture.componentInstance.closeMobileMenu();
    expect(document.documentElement.style.overflow).toBe('');
    expect(page.hasAttribute('inert')).toBeFalse();
    page.remove();
  });

  it('closes the menu and returns to the top when the current page is chosen', () => {
    const fixture = TestBed.createComponent(NavbarComponent);
    spyOnProperty(TestBed.inject(Router), 'url').and.returnValue('/home?from=menu');
    const scrollTo = spyOn(window, 'scrollTo');
    fixture.detectChanges();
    fixture.componentInstance.toggleMobileMenu();

    fixture.componentInstance.onNavClick('/about');
    expect(fixture.componentInstance.isCollapsed).toBeFalse();
    expect(scrollTo).not.toHaveBeenCalled();

    fixture.componentInstance.onNavClick('/home');
    expect(fixture.componentInstance.isCollapsed).toBeTrue();
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });
});
