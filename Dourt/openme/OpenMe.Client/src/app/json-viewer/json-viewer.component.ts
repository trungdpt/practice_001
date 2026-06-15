import { Component, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

interface JsonNode {
  key: string | number;
  value: unknown;
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  expanded: boolean;
  children: JsonNode[];
}

@Component({
  selector: 'app-json-viewer',
  template: `
    <div class="json-tool">
      <div class="input-panel">
        <div class="input-header">
          <label>Paste JSON</label>
          <button class="sample-btn" (click)="loadSample()">Sample</button>
        </div>
        <textarea
          [value]="raw()"
          (input)="onInput($event)"
          placeholder='{"key": "value"}'
          spellcheck="false"
        ></textarea>
      </div>
      <div class="output-panel">
        <div class="output-header">
          <label>Formatted</label>
          @if (raw().trim()) {
            <button class="copy-btn" (click)="copy()">{{ copied() ? 'Copied!' : 'Copy' }}</button>
          }
        </div>
        @if (error()) {
          <div class="error">{{ error() }}</div>
        } @else if (tree().length > 0) {
          <div class="tree">
            @for (node of tree(); track node.key) {
              <ng-container *ngTemplateOutlet="nodeTpl; context: { $implicit: node, depth: 0 }"></ng-container>
            }
          </div>
        }
      </div>
    </div>

    <ng-template #nodeTpl let-node let-depth="depth">
      <div class="node" [style.padding-left.px]="depth * 20">
        @if (node.type === 'object' || node.type === 'array') {
          <span class="toggle" (click)="node.expanded = !node.expanded">
            {{ node.expanded ? '▼' : '▶' }}
          </span>
          <span class="key">{{ node.key }}</span>
          <span class="brace">{{ node.type === 'object' ? '{' : '[' }}</span>
          @if (!node.expanded) {
            <span class="ellipsis">{{ node.children.length }} items</span>
            <span class="brace">{{ node.type === 'object' ? '}' : ']' }}</span>
          }
        } @else {
          <span class="spacer"></span>
          <span class="key">{{ node.key }}</span>
          <span class="colon">: </span>
          <span class="{{ node.type }}">{{ formatValue(node) }}</span>
        }
      </div>
      @if ((node.type === 'object' || node.type === 'array') && node.expanded) {
        @for (child of node.children; track child.key) {
          <ng-container *ngTemplateOutlet="nodeTpl; context: { $implicit: child, depth: depth + 1 }"></ng-container>
        }
        <div class="node" [style.padding-left.px]="depth * 20">
          <span class="spacer"></span>
          <span class="brace">{{ node.type === 'object' ? '}' : ']' }}</span>
        </div>
      }
    </ng-template>
  `,
  imports: [NgTemplateOutlet],
  styles: `
    .json-tool {
      display: flex;
      gap: 16px;
      height: calc(100vh - 160px);
      padding: 0 24px 24px;
      box-sizing: border-box;
    }
    .input-panel, .output-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    label {
      font-weight: 600;
      margin-bottom: 6px;
      color: #444;
    }
    textarea {
      flex: 1;
      font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
      font-size: 13px;
      padding: 12px;
      border: 1px solid #d0d0d0;
      border-radius: 6px;
      resize: none;
      background: #fafafa;
      color: #333;
      line-height: 1.5;
    }
    textarea:focus {
      outline: 2px solid #4f8bf9;
      border-color: #4f8bf9;
    }
    .input-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .sample-btn {
      padding: 4px 12px;
      border: 1px solid #ccc;
      border-radius: 4px;
      background: #fff;
      cursor: pointer;
      font-size: 12px;
    }
    .sample-btn:hover { background: #f0f0f0; }
    .output-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .copy-btn {
      padding: 4px 12px;
      border: 1px solid #ccc;
      border-radius: 4px;
      background: #fff;
      cursor: pointer;
      font-size: 12px;
    }
    .copy-btn:hover { background: #f0f0f0; }
    .tree {
      flex: 1;
      overflow: auto;
      font-family: 'SF Mono', 'Fira Code', monospace;
      font-size: 13px;
      padding: 12px;
      border: 1px solid #d0d0d0;
      border-radius: 6px;
      background: #fafafa;
    }
    .node {
      line-height: 1.6;
      white-space: nowrap;
    }
    .toggle {
      cursor: pointer;
      color: #666;
      display: inline-block;
      width: 14px;
      user-select: none;
    }
    .key { color: #0550ae; }
    .colon { color: #666; }
    .brace { color: #333; font-weight: 600; }
    .ellipsis { color: #999; font-style: italic; margin-left: 6px; }
    .spacer { display: inline-block; width: 14px; }
    .string { color: #0a3069; }
    .number { color: #0550ae; }
    .boolean { color: #cf222e; }
    .null { color: #666; font-style: italic; }
    .error {
      color: #cf222e;
      padding: 12px;
      border: 1px solid #fca5a5;
      border-radius: 6px;
      background: #fef2f2;
      font-family: monospace;
    }
  `,
})
export class JsonViewerComponent {
  raw = signal('');
  error = signal('');
  tree = signal<JsonNode[]>([]);
  copied = signal(false);

  loadSample() {
    const sample = {
      name: "OpenMe API",
      version: "1.0.0",
      features: ["PDF conversion", "Image processing", "OCR"],
      config: {
        maxFileSize: "10MB",
        supportedFormats: ["png", "jpg", "webp"],
        auth: { provider: "OpenIddict", scopes: ["openid", "profile", "email"] }
      },
      stats: { users: 142, conversions: 3847, uptime: 99.9 },
      active: true,
      tags: null
    };
    this.raw.set(JSON.stringify(sample));
    this.onInput({ target: { value: this.raw() } } as any);
  }

  onInput(event: Event) {
    const value = (event.target as HTMLTextAreaElement).value;
    this.raw.set(value);
    this.copied.set(false);

    if (!value.trim()) {
      this.error.set('');
      this.tree.set([]);
      return;
    }

    try {
      const parsed = JSON.parse(value);
      this.error.set('');
      this.tree.set(this.toNodes(parsed));
    } catch (e) {
      this.error.set((e as Error).message);
      this.tree.set([]);
    }
  }

  copy() {
    try {
      const formatted = JSON.stringify(JSON.parse(this.raw()), null, 2);
      navigator.clipboard.writeText(formatted);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1500);
    } catch {}
  }

  formatValue(node: JsonNode): string {
    if (node.type === 'string') return `"${node.value}"`;
    return String(node.value);
  }

  private toNodes(data: unknown, key: string | number = ''): JsonNode[] {
    if (Array.isArray(data)) {
      return [this.makeNode(key, data, 'array', true)];
    }
    if (data !== null && typeof data === 'object') {
      return [this.makeNode(key, data, 'object', true)];
    }
    return [this.makeNode(key, data, this.getType(data), false)];
  }

  private makeNode(
    key: string | number,
    value: unknown,
    type: JsonNode['type'],
    expanded: boolean,
  ): JsonNode {
    const children: JsonNode[] = [];
    if (type === 'object') {
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        children.push(...this.toNodes(v, k));
      }
    } else if (type === 'array') {
      (value as unknown[]).forEach((v, i) => {
        children.push(...this.toNodes(v, i));
      });
    }
    return { key, value, type, expanded, children };
  }

  private getType(v: unknown): JsonNode['type'] {
    if (v === null) return 'null';
    if (typeof v === 'string') return 'string';
    if (typeof v === 'number') return 'number';
    if (typeof v === 'boolean') return 'boolean';
    return 'object';
  }
}
