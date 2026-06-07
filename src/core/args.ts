export function readOption(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);

  if (index < 0) {
    return undefined;
  }

  const value = args[index + 1];
  return value && !value.startsWith("--") ? value : undefined;
}

export function appendOption(args: string[], name: string, value?: string): string[] {
  return value ? [...args, name, value] : args;
}
