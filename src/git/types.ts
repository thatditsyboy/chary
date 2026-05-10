export interface Commit {
  sha: string;
  message: string;
  author: string;
  date: string;
}

export type FileChangeStatus =
  | 'A'  // Added
  | 'D'  // Deleted
  | 'M'  // Modified
  | 'R'  // Renamed
  | 'C'  // Copied
  | 'T'  // Type changed
  | 'U'  // Unmerged
  | 'X'; // Unknown

export interface FileChange {
  status: FileChangeStatus;
  path: string;
  oldPath?: string; // populated for renames and copies
}
