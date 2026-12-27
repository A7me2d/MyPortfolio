import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { CommonModule, ViewportScroller } from '@angular/common';
import { TranslationService } from '../services/translation.service';

@Component({
  selector: 'app-services',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule],
  templateUrl: './services.component.html',
  styleUrls: ['./services.component.scss']
})
export class ServicesComponent implements OnInit {
  readonly services = [
    { key: 'service1', icon: 'fa-solid fa-code' },
    { key: 'service2', icon: 'fa-solid fa-pen-ruler' },
    { key: 'service3', icon: 'fa-solid fa-wrench' },
    { key: 'service4', icon: 'fa-solid fa-plug' },
    { key: 'service5', icon: 'fa-solid fa-cubes' },
    { key: 'service6', icon: 'fa-solid fa-brain' }
  ];

  constructor(private viewportScroller: ViewportScroller, private translationService: TranslationService) { }

  ngOnInit(): void {
    this.viewportScroller.scrollToPosition([0, 0]);
  }

  t(key: string): string {
    return this.translationService.getTranslation(key);
  }
}
