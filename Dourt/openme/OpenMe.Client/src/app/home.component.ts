import { Component, inject, signal } from '@angular/core';
import { ApiService } from './api.service';

interface ImageItem {
  file: File;
  url: string;
}

@Component({
  selector: 'app-home',
  template: `
    <div class="container">
      <header>
        <h1>OpenMe</h1>
        <p>Convert images to PDF</p>
      </header>

      <div class="upload-area">
        <label class="upload-btn">
          + Add Images
          <input
            type="file"
            multiple
            accept="image/*"
            (change)="onFilesSelected($event)"
            hidden
          />
        </label>
      </div>

      @if (images().length > 0) {
        <div class="image-grid">
          @for (item of images(); track item.url; let i = $index) {
            <div class="image-card">
              <button class="remove-btn" (click)="removeImage(i)">&times;</button>
              <div class="reorder">
                <button [disabled]="i === 0" (click)="moveImage(i, -1)">&#9650;</button>
                <button [disabled]="i === images().length - 1" (click)="moveImage(i, 1)">&#9660;</button>
              </div>
              <img [src]="item.url" [alt]="item.file.name" />
              <span class="file-name">{{ item.file.name }}</span>
            </div>
          }
        </div>

        <button class="convert-btn" [disabled]="loading()" (click)="convert()">
          {{ loading() ? 'Converting...' : 'Convert to PDF' }}
        </button>
      }

      @if (error()) {
        <p class="error">{{ error() }}</p>
      }
    </div>
  `,
  styleUrl: './home.scss',
})
export class HomeComponent {
  private readonly api = inject(ApiService);

  readonly images = signal<ImageItem[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const newImages: ImageItem[] = [];
    for (const file of Array.from(input.files)) {
      if (!file.type.startsWith('image/')) continue;
      newImages.push({ file, url: URL.createObjectURL(file) });
    }
    this.images.update(prev => [...prev, ...newImages]);
    input.value = '';
  }

  removeImage(index: number): void {
    this.images.update(prev => {
      URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  }

  moveImage(index: number, direction: -1 | 1): void {
    this.images.update(prev => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      [prev[index], prev[target]] = [prev[target], prev[index]];
      return [...prev];
    });
  }

  async convert(): Promise<void> {
    if (this.images().length === 0) return;
    this.loading.set(true);
    this.error.set('');

    try {
      const blob = await this.api.convertToPdf(this.images().map(i => i.file)).toPromise();
      const url = URL.createObjectURL(blob!);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'converted.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      this.error.set('Conversion failed. Make sure the API server is running.');
    } finally {
      this.loading.set(false);
    }
  }
}
