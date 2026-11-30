interface FileService {
    readText(path: string): Promise<string>;
    writeText(path: string, content: string): Promise<void>;

    readBinary(path: string): Promise<Uint8Array>;
    writeBinary(path: string, data: Uint8Array): Promise<void>;

    exists(path: string): Promise<boolean>;
    createDirectory(path: string): Promise<void>;
    deleteFile(path: string): Promise<void>;
    copyFile(source: string, destination: string): Promise<void>;
}
