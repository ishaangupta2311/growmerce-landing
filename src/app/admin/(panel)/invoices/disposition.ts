/** A PDF opens in the browser's own viewer, which can save it too; `?download=1` saves it straight away. */
export function disposition(request: Request): "inline" | "attachment" {
  return new URL(request.url).searchParams.get("download") === "1" ? "attachment" : "inline";
}
