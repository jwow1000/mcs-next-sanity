import { formatDate, getArticles } from "@/padma/articles";
import type { Story } from "@/sanity/queries";
import StoryIntro from "../story-intro";
import StoryShell from "../story-shell";
import Archive from "./archive";
import { fontVariables } from "./fonts";

export default async function WorliNewspaperArchive({
  story,
}: {
  story: Story;
}) {
  const articles = await getArticles();

  return (
    <main className={fontVariables}>
      <StoryShell
        id="archive"
        title={story.title}
        intro={
          story.hasIntro && (
            <StoryIntro
              title={story.title}
              image={story.mainImage}
              text={story.intro}
              enterLabel={story.enterLabel}
            />
          )
        }
      >
        <Archive
          articles={articles.map(({ id, headline, tags, date }) => ({
            id,
            headline,
            tags,
            date: date && formatDate(date),
          }))}
        />
      </StoryShell>
    </main>
  );
}
