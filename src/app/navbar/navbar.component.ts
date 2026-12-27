import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, HostListener, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { RouterModule } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { TranslationService } from '../services/translation.service';

interface NavItem {
  link: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss' ,'./navbar.component2.scss']
})
export class NavbarComponent implements OnInit, OnDestroy {
  isCollapsed = true;
  isMobile = false;
  isScrolled = false;
  isSearchActive = false;
  isDarkMode = true;
  currentLang = 'en';
  private langSubscription?: Subscription;
  private readonly routerSubscription: Subscription;

  @ViewChild('menuToggle') private menuToggle?: ElementRef<HTMLButtonElement>;

  navItems: NavItem[] = [
    { link: '/home', label: 'navbar.home', icon: 'fa-solid fa-house' },
    { link: '/about', label: 'navbar.about', icon: 'fa-solid fa-user' },
    // { link: '/services', label: 'navbar.services', icon: 'fa-solid fa-briefcase' },
    { link: '/projects', label: 'navbar.projects', icon: 'fa-solid fa-code' },
    { link: '/resume', label: 'navbar.resume', icon: 'fa-solid fa-file-lines' }
  ];

  constructor(
    private router: Router,
    private translationService: TranslationService,
    private host: ElementRef<HTMLElement>
  ) {
    // Subscribe to router events to close mobile menu on navigation
    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => this.setMenuOpen(false));
  }

  ngOnInit() {
    this.checkScreenSize();
    this.langSubscription = this.translationService.lang$.subscribe(lang => {
      this.currentLang = lang;
    });
    this.loadSavedTheme();
  }

  ngOnDestroy() {
    this.langSubscription?.unsubscribe();
    this.routerSubscription.unsubscribe();
    this.setMenuOpen(false);
  }

  @HostListener('window:resize')
  onResize() {
    this.checkScreenSize();
  }

  @HostListener('window:scroll')
  onScroll() {
    this.isScrolled = window.scrollY > 50;
  }

  private checkScreenSize() {
    const isMobile = window.innerWidth < 768;
    // Phones fire resize when the address bar hides, so only react when the layout really changes.
    if (isMobile === this.isMobile) return;
    this.isMobile = isMobile;
    this.setMenuOpen(false);
  }

  private loadSavedTheme() {
    const savedTheme = this.readPreference('preferredTheme');

    if (savedTheme) {
      this.isDarkMode = savedTheme === 'dark';
      this.applyTheme();
    }
  }

  toggleMobileMenu() {
    this.setMenuOpen(this.isCollapsed);
  }

  closeMobileMenu() {
    this.setMenuOpen(false);
  }

  /** The router ignores links to the current page, so close the menu and go to the top here. */
  onNavClick(link: string): void {
    if (this.router.url.split(/[?#]/)[0] !== link) return;
    this.closeMobileMenu();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  /** While the menu is open, the page behind it can't be scrolled, clicked or reached by keyboard. */
  private setMenuOpen(open: boolean): void {
    this.isCollapsed = !open;
    document.documentElement.style.overflow = open ? 'hidden' : '';
    const host = this.host.nativeElement;
    for (const sibling of Array.from(host.parentElement?.children ?? [])) {
      if (sibling !== host) sibling.toggleAttribute('inert', open);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (!this.isCollapsed && this.isMobile) {
      this.closeMobileMenu();
      this.menuToggle?.nativeElement.focus();
    }
  }

  private readPreference(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private savePreference(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Storage can be blocked by the browser; the choice then lasts for this visit only.
    }
  }

  toggleSearch() {
    this.isSearchActive = !this.isSearchActive;
    if (this.isSearchActive) {
      setTimeout(() => {
        const searchInput = document.querySelector('.search-container input') as HTMLInputElement;
        searchInput?.focus();
      }, 100);
    }
  }

  filterNavItems(event: KeyboardEvent) {
    const searchTerm = (event.target as HTMLInputElement).value.toLowerCase();
    // Filter nav items based on search term
    this.navItems.forEach(item => {
      const navLink = document.querySelector(`a[routerLink="${item.link}"]`) as HTMLElement;
      if (navLink) {
        const label = this.t(item.label).toLowerCase();
        navLink.style.display = label.includes(searchTerm) ? 'flex' : 'none';
      }
    });
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme();
    this.savePreference('preferredTheme', this.isDarkMode ? 'dark' : 'light');
  }

  private applyTheme() {
    document.documentElement.setAttribute('data-theme', this.isDarkMode ? 'dark' : 'light');
  }

  switchLanguage(lang: string) {
    const selectedLang = lang === 'ar' ? 'ar' : 'en';
    this.savePreference('preferredLang', selectedLang);
    this.translationService.loadLanguage(selectedLang);
  }

  t(key: string): string {
    return this.translationService.getTranslation(key);
  }
}
