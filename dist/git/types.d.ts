export interface Commit {
    sha: string;
    message: string;
    author: string;
    date: string;
}
export type FileStatus = 'A' | 'M' | 'D' | 'R' | 'C' | 'T' | 'U' | 'X' | 'B';
export interface FileChange {
    status: FileStatus;
    path: string;
    oldPath?: string;
}
