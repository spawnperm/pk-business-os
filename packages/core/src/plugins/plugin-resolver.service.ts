import { Injectable } from '@nestjs/common';
import { PluginRegistryService } from './plugin-registry.service';

@Injectable()
export class PluginResolverService {
  constructor(private readonly registry: PluginRegistryService) {}

  resolve(pluginNames: string[]): string[] {
    const graph = new Map<string, string[]>();
    const inDegree = new Map<string, number>();

    for (const name of pluginNames) {
      const manifest = this.registry.getManifest(name);
      if (!manifest) throw new Error(`Plugin not found: ${name}`);
      graph.set(name, manifest.dependencies || []);
      if (!inDegree.has(name)) inDegree.set(name, 0);
    }

    for (const [, deps] of graph) {
      for (const dep of deps) {
        if (!graph.has(dep)) {
          const depManifest = this.registry.getManifest(dep);
          if (!depManifest) throw new Error(`Missing dependency: ${dep}`);
          graph.set(dep, depManifest.dependencies || []);
          inDegree.set(dep, (inDegree.get(dep) || 0));
        }
      }
    }

    for (const [, deps] of graph) {
      for (const dep of deps) {
        inDegree.set(dep, (inDegree.get(dep) || 0) + 1);
      }
    }

    const queue: string[] = [];
    for (const [name, degree] of inDegree) {
      if (degree === 0) queue.push(name);
    }

    const result: string[] = [];
    while (queue.length > 0) {
      const name = queue.shift()!;
      result.push(name);
      const deps = graph.get(name) || [];
      for (const dep of deps) {
        const newDegree = (inDegree.get(dep) || 1) - 1;
        inDegree.set(dep, newDegree);
        if (newDegree === 0) queue.push(dep);
      }
    }

    if (result.length !== graph.size) {
      throw new Error('Circular dependency detected in plugins');
    }

    return result;
  }
}
