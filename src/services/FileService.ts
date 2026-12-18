import { BaseDirectory, exists, mkdir, readDir, readTextFile, writeTextFile, readFile, writeFile, remove, DirEntry } from '@tauri-apps/plugin-fs';
import { join } from '@tauri-apps/api/path';
import { open } from '@tauri-apps/plugin-dialog';

export class FileService {
    async pickFolder(title = 'Select Trip Folder'): Promise<string | null> {
        const selected = await open({
            directory: true,
            multiple: false,
            title,
        });
        return typeof selected === 'string' ? selected : null;
    }

    async resolvePath(baseDir: string, relativePath: string): Promise<string> {
        return join(baseDir, relativePath);
    }

    async fileExists(targetPath: string, baseDir?: BaseDirectory): Promise<boolean> {
        return exists(targetPath, { baseDir });
    }

    getParentDir(filePath: string): string {
        const lastSep = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'));
        if (lastSep <= 0) return '';

        return filePath.slice(0, lastSep);
    }

    async ensureDir(dirPath: string, baseDir?: BaseDirectory): Promise<void> {
        if (!(await exists(dirPath))) {
            await mkdir(dirPath, { baseDir, recursive: true });
        }
    }

    async ensureParentDir(filePath: string, baseDir?: BaseDirectory): Promise<void> {
        const parentDir = this.getParentDir(filePath);
        if (parentDir && parentDir.length > 0) await this.ensureDir(parentDir, baseDir);
    }

    async readText(filePath: string, baseDir?: BaseDirectory): Promise<string> {
        return readTextFile(filePath, { baseDir });
    }

    async writeText(content: string, filePath: string, baseDir?: BaseDirectory): Promise<void> {
        await this.ensureParentDir(filePath, baseDir);
        await writeTextFile(filePath, content, { baseDir });
    }

    async readJson<T>(filePath: string, baseDir?: BaseDirectory): Promise<T> {
        const raw = await this.readText(filePath, baseDir);
        return JSON.parse(raw) as T;
    }

    async writeJson(filePath: string, data: unknown, baseDir?: BaseDirectory): Promise<void> {
        const formatted = JSON.stringify(data, null, 2) + '\n';
        await this.writeText(filePath, formatted, baseDir);
    }

    async readBinary(filePath: string): Promise<Uint8Array> {
        return readFile(filePath);
    }

    async writeBinary(filePath: string, bytes: Uint8Array): Promise<void> {
        await this.ensureParentDir(filePath);
        await writeFile(filePath, bytes);
    }

    async listEntries(dirPath: string, baseDir?: BaseDirectory): Promise<DirEntry[]> {
        return readDir(dirPath, { baseDir });
    }

    async deleteFile(filePath: string, baseDir?: BaseDirectory): Promise<void> {
        if (await this.fileExists(filePath, baseDir)) await remove(filePath, { baseDir });
    }
}
