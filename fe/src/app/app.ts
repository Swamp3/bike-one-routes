import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { inject as injectVercelAnalytics } from '@vercel/analytics';
import packageJson from '../../package.json';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styles: `
    .app-version {
      position: fixed;
      bottom: var(--space-2);
      right: var(--space-3);
      font-size: var(--text-1);
      color: var(--ink-faint);
      background: none;
      border: none;
      cursor: pointer;
      z-index: var(--z-header);
    }

    .app-version:hover {
      color: var(--ink);
    }

    .changelog-overlay {
      position: fixed;
      inset: 0;
      background: var(--scrim-70);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-4);
      z-index: var(--z-skip);
    }

    .changelog-panel {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-lg);
      width: 100%;
      max-width: 640px;
      max-height: 80vh;
      display: flex;
      flex-direction: column;
    }

    .changelog-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4) var(--space-5);
      border-bottom: 1px solid var(--line);
    }

    .changelog-header h2 {
      font-size: var(--text-8);
    }

    .changelog-close {
      min-width: 44px;
      min-height: 44px;
      background: none;
      border: none;
      font-size: var(--text-10);
      line-height: 1;
      cursor: pointer;
      color: var(--ink-muted);
    }

    .changelog-body {
      padding: var(--space-5);
      overflow-y: auto;
      white-space: pre-wrap;
      font-family: var(--font-mono);
      font-size: var(--text-1);
    }
  `,
})
export class App implements OnInit {
  version = packageJson.version;

  readonly showChangelog = signal(false);
  readonly changelogText = signal<string | null>(null);

  ngOnInit(): void {
    injectVercelAnalytics();
  }

  async openChangelog(): Promise<void> {
    this.showChangelog.set(true);
    if (this.changelogText() !== null) return;
    try {
      const response = await fetch('/CHANGELOG.md');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      this.changelogText.set(await response.text());
    } catch (err) {
      console.error('Error loading changelog:', err);
      this.changelogText.set('Changelog konnte nicht geladen werden.');
    }
  }

  closeChangelog(): void {
    this.showChangelog.set(false);
  }
}
