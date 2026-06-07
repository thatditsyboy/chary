export const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m',
};

export function colorize(text: string, color: string): string {
  return `${color}${text}${colors.reset}`;
}

export function success(text: string): string {
  return colorize(text, colors.green);
}

export function error(text: string): string {
  return colorize(text, colors.red);
}

export function info(text: string): string {
  return colorize(text, colors.blue);
}

export function warn(text: string): string {
  return colorize(text, colors.yellow);
}

export function step(text: string): string {
  return colorize(text, colors.cyan);
}
