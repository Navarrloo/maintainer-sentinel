export function readOption(args, name) {
    const index = args.indexOf(name);
    if (index < 0) {
        return undefined;
    }
    const value = args[index + 1];
    return value && !value.startsWith("--") ? value : undefined;
}
export function appendOption(args, name, value) {
    return value ? [...args, name, value] : args;
}
//# sourceMappingURL=args.js.map