import {
  createContext,
  memo,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import { useLocation } from "react-router";
import { writePref } from "../../kit/components/prefs";
import { PixelIcon, useTheme } from "../kit-ui";
import { useI18n } from "../i18n";
import { copyText } from "../lib/clipboard";
import {
  repositoryFileOf,
  resolveMarkdownUrl,
  resolveSrcSet,
  themedMedia,
  type RepositoryRenames,
} from "../lib/markdown";
import type { RepoBaseUrls } from "../lib/mods";
import { localeOfReadmeLink, type Readme } from "../lib/readme-language";
import { README_PLUGINS } from "../lib/readme-pipeline";
import { localeInfo, stripLocale, withLocale } from "../locales";
import { RouterLink } from "./router-link";

export interface MarkdownProps {
  children: string;
  /** Raw file base of the repository the README came from, trailing slash included. */
  rawBase: string;
  /** Browsable file base of the same repository, for links to files. */
  blobBase: string;
  /** Repositories that moved, so links to their old addresses can be updated. */
  renames: RepositoryRenames;
  /** The README's folder in the repository (`docs/`), which its relative paths start from; the root when absent. */
  dir?: string;
  /** The READMEs of the version in each language: a link to one leads to this page in its language. */
  readmes?: readonly Readme[];
}

interface ReadmeContextValue {
  bases: RepoBaseUrls;
  renames: RepositoryRenames;
  readmes: readonly Readme[];
}

/**
 * Where the README being rendered came from. The element components below
 * read it from here, so they stay the same components from render to render
 * and React never has to rebuild the README's links and images.
 */
const ReadmeContext = createContext<ReadmeContextValue>({
  bases: { raw: "", blob: "" },
  renames: {},
  readmes: [],
});

/** A fenced block in the kit's code frame, with a copy button. */
function CodeBlock({ children }: { children?: ReactNode }) {
  const { t } = useI18n();
  // Counts copies, so each click restarts the "Copied!" timer.
  const [copies, setCopies] = useState(0);
  const copied = copies > 0;

  useEffect(() => {
    if (!copies) return;
    const timer = setTimeout(() => setCopies(0), 1600);
    return () => clearTimeout(timer);
  }, [copies]);

  return (
    <div className="kit-code mods-code">
      <button
        type="button"
        className="kit-code-copy mods-code-copy"
        data-kit-copy=""
        data-copied={copied ? t.copied : undefined}
        aria-label={copied ? t.copiedShort : t.copyCode}
        onClick={async (e) => {
          const code = e.currentTarget.parentElement?.querySelector("pre");
          if (!code || !(await copyText(code.innerText.replace(/\n$/, "")))) {
            return;
          }
          setCopies((n) => n + 1);
        }}
      >
        <PixelIcon name="copy" className="kit-icon-copy" />
        <PixelIcon name="check" className="kit-icon-done" />
      </button>
      <pre>{children}</pre>
    </div>
  );
}

const components: Components = {
  // READMEs link and embed files relative to their own repository.
  // A link to the README in another language ("English | 简体中文") leads to this page in that language, as the
  // language menu does; one in a language the site has no pages in still leads to the file.
  a: function ReadmeLink({ node, href, ...props }) {
    const { bases, renames, readmes } = useContext(ReadmeContext);
    const { locale } = useI18n();
    const { pathname, search } = useLocation();
    const resolved = resolveMarkdownUrl(href, "link", bases, renames);
    const file = repositoryFileOf(resolved, bases);
    const target = file === null ? null : localeOfReadmeLink(file, readmes, locale);
    if (target === null) return <a href={resolved} {...props} />;
    const { lang } = localeInfo(target);
    return (
      <RouterLink
        href={withLocale(stripLocale(pathname), target) + search}
        exact
        hrefLang={lang}
        onClick={() => target !== locale && writePref("lang", lang)}
        {...props}
      />
    );
  },
  img: function ReadmeImage({ node, src, srcSet, ...props }) {
    const { bases, renames } = useContext(ReadmeContext);
    // `alt` is passed through when the markdown has it.
    return (
      <img
        src={typeof src === "string" ? resolveMarkdownUrl(src, "image", bases, renames) : src}
        srcSet={srcSet && resolveSrcSet(srcSet, bases, renames)}
        {...props}
      />
    );
  },
  // `<picture>` light/dark pairs follow the theme picked on this site.
  source: function ReadmeSource({ node, media, srcSet, ...props }) {
    const { bases, renames } = useContext(ReadmeContext);
    // `null` while hydrating (the server cannot know the theme), then the pick.
    const { preference, resolved } = useTheme();
    const picked = preference && preference !== "auto" ? resolved : null;
    return (
      <source
        media={themedMedia(media, picked)}
        srcSet={srcSet && resolveSrcSet(srcSet, bases, renames)}
        {...props}
      />
    );
  },
  pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
  // Wide tables scroll inside their frame instead of the page.
  table: ({ node, ...props }) => (
    <div className="kit-table-wrap">
      <table {...props} />
    </div>
  ),
};

const NO_READMES: readonly Readme[] = [];

/**
 * A README, rendered the same way at build time and in the browser (when
 * another version is picked), into the kit's prose styles. Memoized: the
 * README only renders again when it, or where it came from, changes.
 */
export const Markdown = memo(function Markdown({
  children,
  rawBase,
  blobBase,
  renames,
  dir = "",
  readmes = NO_READMES,
}: MarkdownProps) {
  const context = useMemo(
    () => ({ bases: { raw: rawBase, blob: blobBase, dir }, renames, readmes }),
    [rawBase, blobBase, dir, renames, readmes],
  );
  return (
    <ReadmeContext value={context}>
      <ReactMarkdown {...README_PLUGINS} components={components}>
        {children}
      </ReactMarkdown>
    </ReadmeContext>
  );
});
