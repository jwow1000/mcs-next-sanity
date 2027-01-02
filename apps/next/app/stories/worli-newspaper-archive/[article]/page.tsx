import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArticleBody,
  ArticleHeadline,
} from "@/components/stories/worli-newspaper-archive/article-text";
import {
  fontVariables,
  mono,
  sans,
} from "@/components/stories/worli-newspaper-archive/fonts";
import { LanguageSwitch } from "@/components/stories/worli-newspaper-archive/language";
import PaperBackground from "@/components/stories/worli-newspaper-archive/paper-background";
import ScanLightbox from "@/components/stories/worli-newspaper-archive/scan-lightbox";
import { formatDate, getArticles, pdfUrl, scanUrl } from "@/padma/articles";

type Props = PageProps<"/stories/worli-newspaper-archive/[article]">;

// Unknown addresses wait for the lookup, so they get a real 404 status.
export const ensureStatic = "navigation";
export const instant = false;

export async function generateStaticParams() {
  return (await getArticles()).map(({ id }) => ({ article: id }));
}

async function getArticle(params: Props["params"]) {
  const { article: id } = await params;
  return (await getArticles()).find((article) => article.id === id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getArticle(params);
  return article ? { title: article.headline.english } : {};
}

export default async function ArticlePage({ params }: Props) {
  const article = await getArticle(params);
  if (!article) notFound();

  const details = [
    ["Publisher", article.publisher],
    ["Place", article.place],
    ["Tags", article.tags.join(", ")],
    ["Voices", article.voices],
    ["Notes", article.questions],
  ].filter(([, value]) => value);

  return (
    <main
      className={`${fontVariables} ${sans} relative isolate grid flex-1 content-start gap-x-16 gap-y-10 px-4 pt-6 pb-24 text-black md:grid-cols-2 md:px-10 md:pt-8`}
    >
      <PaperBackground />
      <div className="flex flex-col items-start gap-6">
        <div className={`${mono} flex flex-col gap-4`}>
          <Link
            href="/stories/worli-newspaper-archive#archive"
            className="text-sm tracking-wider uppercase hover:underline"
          >
            [Back to the archive]
          </Link>
          <LanguageSwitch />
        </div>
        <header className="mt-6">
          {article.date && (
            <p className={`${mono} font-bold uppercase`}>{formatDate(article.date)}</p>
          )}
          <h1 className="mt-2 text-3xl leading-[1.15] text-balance">
            <ArticleHeadline headline={article.headline} />
          </h1>
        </header>
        <ScanLightbox
          pdf={pdfUrl(article.id)}
          scan={scanUrl(article.id)}
          title={article.headline.english}
          className={`${mono} group block w-full text-sm`}
        >
          <Image
            src={scanUrl(article.id)}
            alt={`Scan of the newspaper article, which is in Marathi. Translated headline: ${article.headline.english}`}
            width={1024}
            height={Math.round(1024 / article.ratio)}
            preload
            sizes="(min-width: 768px) 40vw, 100vw"
            // Fits the screen's height while still holding its space before it loads.
            style={{ maxWidth: `${80 * article.ratio}svh` }}
            className="h-auto w-full mix-blend-multiply"
          />
          <span className="mt-2 block group-hover:underline">
            View the full scan (PDF)
          </span>
        </ScanLightbox>
      </div>
      <div className="md:pt-16">
        {details.length > 0 && (
          <dl
            className={`${mono} mb-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-b border-black pb-6 text-sm uppercase`}
          >
            {details.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="font-bold tracking-wider">{label}</dt>
                <dd className="whitespace-pre-line">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <ArticleBody text={article.text} />
      </div>
    </main>
  );
}
