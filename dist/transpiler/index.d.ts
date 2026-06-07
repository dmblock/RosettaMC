export interface BuildOptions {
    entry: string;
    target: 'lse' | 'mcjs';
    outdir: string;
    pluginName: string;
    pluginVersion: string;
    minify: boolean;
}
export interface BuildResult {
    outputPath: string;
    target: string;
}
export declare function build(options: BuildOptions): Promise<BuildResult>;
