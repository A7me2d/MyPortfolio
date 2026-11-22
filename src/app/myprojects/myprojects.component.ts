import { ChangeDetectionStrategy, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule, ViewportScroller } from '@angular/common';
import { CaseStudyField, LanguageText, Project, Technology } from './project.model';
import { CASE_STUDY_LABELS, PROJECT_FILTERS, PROJECTS } from './project.data';
import { TranslationService } from '../services/translation.service';
import { Subscription } from 'rxjs';
import * as Aos from 'aos';

@Component({
  selector: 'app-myprojects',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule],
  templateUrl: './myprojects.component.html',
  styleUrls: ['./myprojects.component.scss']
})
export class MyprojectsComponent implements OnInit, OnDestroy {
  readonly projects: readonly Project[] = PROJECTS;

  readonly filterOptions = PROJECT_FILTERS;
  readonly caseStudyFields: CaseStudyField[] = ['context', 'role', 'work', 'outcome'];
  filteredProjects: Project[] = [];
  activeFilter = 'all';
  isModalOpen = false;
  selectedProject: Project | null = null;
  searchTerm = '';
  currentLang = 'en';
  private langSub?: Subscription;
  private triggerElement?: HTMLElement;

  @ViewChild('modalCloseButton') private modalCloseButton?: ElementRef<HTMLButtonElement>;

  constructor(
    private viewportScroller: ViewportScroller,
    private translationService: TranslationService
  ) {
    this.currentLang = this.translationService.getCurrentLang();
    this.filteredProjects = [...this.projects];
  }

  ngOnInit(): void {
    Aos.init({ duration: 800, easing: 'ease-in-out', once: true, offset: 100 });
    this.viewportScroller.scrollToPosition([0, 0]);
    this.activeFilter = this.getSavedFilter();
    this.langSub = this.translationService.lang$.subscribe(lang => {
      this.currentLang = lang;
      this.searchTerm = this.searchTerm.toLocaleLowerCase(lang);
      this.applyFilters();
      setTimeout(() => Aos.refreshHard());
    });
  }

  ngOnDestroy(): void {
    this.langSub?.unsubscribe();
  }

  t(key: string): string {
    return this.translationService.getTranslation(key);
  }

  text(project: Project, field: CaseStudyField): string {
    if (field === 'title' && project.title) return this.localized(project.title);
    if (field === 'summary' && project.summary) return this.localized(project.summary);
    if (field === 'context' && project.context) return this.localized(project.context);
    if (field === 'role' && project.role) return this.localized(project.role);
    if (field === 'work' && project.work) return this.localized(project.work);
    if (field === 'outcome' && project.outcome) return this.localized(project.outcome);
    if (field === 'title' && project.titleKey) return this.t(project.titleKey);
    if (field === 'summary' && project.descriptionKey) return this.t(project.descriptionKey);
    return '';
  }

  label(key: string): string {
    return this.localized(CASE_STUDY_LABELS[key]);
  }

  linkText(project: Project): string {
    return project.linkLabel ? this.localized(project.linkLabel) : this.t('projects.github');
  }

  private localized(value: LanguageText): string {
    return this.currentLang === 'ar' ? value.ar : value.en;
  }

  private getSavedFilter(): string {
    const saved = localStorage.getItem('projectFilter') ?? 'all';
    return this.filterOptions.includes(saved) ? saved : 'all';
  }

  filterProjects(category: string): void {
    this.activeFilter = category;
    localStorage.setItem('projectFilter', category);
    this.applyFilters();
    setTimeout(() => Aos.refreshHard());
  }

  trackProject(index: number, project: Project): string {
    return project.titleKey || project.title?.en || `${project.category}-${index}`;
  }

  trackTechnology(index: number, technology: Technology): string {
    return technology.name || String(index);
  }

  trackFilter(index: number, value: string): string {
    return value || String(index);
  }

  trackGalleryImage(index: number, image: string): string {
    return image || String(index);
  }

  searchProjects(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value.trim().toLocaleLowerCase(this.currentLang);
    this.applyFilters();
    setTimeout(() => Aos.refreshHard());
  }

  applyFilters(): void {
    const term = this.searchTerm;
    this.filteredProjects = this.projects.filter(project => {
      const matchesCategory = this.activeFilter === 'all' ||
        (this.activeFilter === 'professional' ? project.ownership === 'professional' :
          this.activeFilter === 'personal' ? project.ownership === 'personal' :
            project.category === `projects.${this.activeFilter}`);
      const searchable = [
        project.title ? this.localized(project.title) : '',
        project.summary ? this.localized(project.summary) : '',
        project.context ? this.localized(project.context) : '',
        project.role ? this.localized(project.role) : '',
        project.work ? this.localized(project.work) : '',
        project.outcome ? this.localized(project.outcome) : '',
        project.titleKey ? this.t(project.titleKey) : '',
        project.descriptionKey ? this.t(project.descriptionKey) : '',
        ...project.technologies.map(technology => technology.name)
      ].join(' ').toLocaleLowerCase(this.currentLang);
      return matchesCategory && (!term || searchable.includes(term));
    });
  }

  openProjectDetails(project: Project): void {
    this.triggerElement = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
    this.selectedProject = project;
    this.isModalOpen = true;
    document.body.style.overflow = 'hidden';
    setTimeout(() => this.modalCloseButton?.nativeElement.focus());
  }

  closeModal(): void {
    if (!this.isModalOpen) return;
    this.isModalOpen = false;
    this.selectedProject = null;
    document.body.style.overflow = 'auto';
    setTimeout(() => this.triggerElement?.focus());
  }

  @HostListener('document:keydown', ['$event'])
  handleModalKeyboard(event: KeyboardEvent): void {
    if (!this.isModalOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeModal();
      return;
    }

    if (event.key !== 'Tab') return;
    const focusable = document.querySelectorAll<HTMLElement>(
      '.case-modal a[href], .case-modal button:not([disabled]), .case-modal input:not([disabled]), .case-modal [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) {
      event.preventDefault();
      return;
    }

    const first = focusable.item(0);
    const last = focusable.item(focusable.length - 1);
    const activeIsInModal = document.querySelector('.case-modal')?.contains(document.activeElement) ?? false;
    if (!activeIsInModal) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
