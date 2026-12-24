const LANGS: Record<string, string> = {
  bash: "Terminal",
  sh: "Terminal",
  shell: "Terminal",
  console: "Terminal",
  python: "Python",
  py: "Python",
  javascript: "JavaScript",
  js: "JavaScript",
  typescript: "TypeScript",
  ts: "TypeScript",
  jsx: "JSX",
  groovy: "Groovy",
  c: "C",
  objc: "Objective-C",
  json: "JSON",
  yaml: "YAML",
  yml: "YAML",
  toml: "TOML",
  html: "HTML",
  xml: "XML",
  css: "CSS",
  csharp: "C#",
  cs: "C#",
  php: "PHP",
  ruby: "Ruby",
  go: "Go",
  rust: "Rust",
  java: "Java",
  kotlin: "Kotlin",
  swift: "Swift",
  dart: "Dart",
  elixir: "Elixir",
  ini: "Config",
  env: "Config",
  nginx: "nginx",
  dockerfile: "Dockerfile",
  sql: "SQL",
  text: "",
};

/** Frames each fenced block under a language bar, at render time so the bar is prerendered. */
export function codeFrames(html: string): string {
  return html
    .replace(/<pre><code class="language-([\w#+-]+)">/g, (_, lang: string) => {
      const label = LANGS[lang.toLowerCase()] ?? lang;
      return (
        '<figure class="mkt-code"><figcaption class="mkt-code__bar">' +
        `<span class="mkt-code__lang">${label}</span></figcaption>` +
        `<pre><code class="language-${lang}">`
      );
    })
    .replace(/<\/code><\/pre>/g, "</code></pre></figure>");
}
