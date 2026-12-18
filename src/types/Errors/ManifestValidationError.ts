export class ManifestValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ManifestValidationError';
    }
}
