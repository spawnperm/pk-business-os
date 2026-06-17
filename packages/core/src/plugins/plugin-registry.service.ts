import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

interface PluginManifest {
  name: string;
  version: string;
  description?: string;
  dependencies: string[];
  objectTypes: any[];
  rules: any[];
  hooks: string[];
}

@Injectable()
export class PluginRegistryService implements OnModuleInit {
  private manifests = new Map<string, PluginManifest>();

  async onModuleInit() {
    await this.discoverPlugins();
  }

  async discoverPlugins() {
    const pluginsDir = path.resolve(process.cwd(), '..', 'plugins');
    if (!fs.existsSync(pluginsDir)) {
      const altDir = path.resolve(process.cwd(), '../../plugins');
      if (!fs.existsSync(altDir)) return;
      this.scanDirectory(altDir);
      return;
    }
    this.scanDirectory(pluginsDir);
  }

  private scanDirectory(dir: string) {
    const entries = fs.readdirSync(dir);
    for (const entry of entries) {
      const manifestPath = path.join(dir, entry, 'plugin.json');
      if (fs.existsSync(manifestPath)) {
        const manifest: PluginManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
        this.manifests.set(manifest.name, manifest);
      }
    }
  }

  getManifest(name: string): PluginManifest | undefined {
    return this.manifests.get(name);
  }

  getAllManifests(): PluginManifest[] {
    return Array.from(this.manifests.values());
  }
}
