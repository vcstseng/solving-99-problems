import { syncGovernance } from "./scripts/sync-governance.mjs";
import { syncImplementation } from "./scripts/sync-implementation.mjs";
import { readingLabel, readingHeadings, readingFields } from "./src/_lib/reading-presentation.js";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { syncL2 } from "./scripts/sync-l2.mjs";
import { syncL3 } from "./scripts/sync-l3.mjs";
import fs from "node:fs";

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addFilter("readingLabel", readingLabel);
  eleventyConfig.addFilter("readingHeadings", readingHeadings);
  eleventyConfig.addFilter("readingFields", readingFields);
  eleventyConfig.addFilter("atlasData", (catalogue,governance={},implementation={}) => JSON.stringify({governance,implementation,categories:catalogue.categories,problems:catalogue.problems.map(({id,title,summary,domain,categoryCode,detailUrl,engineeringUrl})=>({id,title,summary,domain,categoryCode,detailUrl,engineeringUrl}))}).replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("take", (items, count) => items.slice(0, count));
  eleventyConfig.addFilter("discoveryData", catalogue => JSON.stringify({categories: catalogue.categories, problems: catalogue.problems.map(({id,title,summary,domain,detailUrl}) => ({id,title,summary,domain,detailUrl}))}).replace(/</g, '\\u003c'));
  eleventyConfig.addPassthroughCopy({ "public/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/styles": "styles" });
  eleventyConfig.addPassthroughCopy({ "node_modules/@mermaid-js/tiny/dist/mermaid.tiny.js": "assets/vendor/mermaid.tiny.js" });
  eleventyConfig.addPassthroughCopy({ "node_modules/katex/dist/katex.min.css": "assets/vendor/katex/katex.min.css" });
  eleventyConfig.addPassthroughCopy({ "node_modules/katex/dist/fonts": "assets/vendor/katex/fonts" });
  // Research material is published only through explicitly authored pages.
  eleventyConfig.ignores.add("src/content/**");
  eleventyConfig.addWatchTarget("./src/content/l2/");
  eleventyConfig.addWatchTarget("./src/content/l3/");
  eleventyConfig.addWatchTarget("./src/content/framework/");
  eleventyConfig.addWatchTarget("./src/content/governance/");
  eleventyConfig.addWatchTarget("./src/content/implementation/");
  const implementationSource = process.env.IMPLEMENTATION_SOURCE_DIR || (fs.existsSync("implementation-source.local") ? fs.readFileSync("implementation-source.local","utf8").trim() : "");
  if (implementationSource) {
    eleventyConfig.addWatchTarget(implementationSource);
    eleventyConfig.on("eleventy.before", () => syncImplementation(implementationSource));
  }
  const governanceSource = process.env.GOVERNANCE_SOURCE_DIR || (fs.existsSync("governance-source.local") ? fs.readFileSync("governance-source.local","utf8").trim() : "");
  if (governanceSource) {
    eleventyConfig.addWatchTarget(governanceSource);
    eleventyConfig.on("eleventy.before", () => syncGovernance(governanceSource));
  }
  // Optional local authoring source; portable builds use the repository copies.
  const localSource = process.env.L2_SOURCE_DIR || (fs.existsSync("l2-source.local") ? fs.readFileSync("l2-source.local", "utf8").trim() : "");
  if (localSource) {
    const syncIds = process.env.L2_SYNC_IDS || (fs.existsSync('l2-sync-ids.local') ? fs.readFileSync('l2-sync-ids.local', 'utf8').trim() : '');
    eleventyConfig.addWatchTarget(localSource);
    eleventyConfig.on("eleventy.before", () => syncL2(localSource, { ids: syncIds.split(/[\s,]+/).filter(Boolean) }));
  }
  const l3Source = process.env.L3_SOURCE_DIR || (fs.existsSync("l3-source.local") ? fs.readFileSync("l3-source.local", "utf8").trim() : "");
  if (l3Source) {
    eleventyConfig.addWatchTarget(l3Source);
    eleventyConfig.on("eleventy.before", () => syncL3(l3Source));
  }

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site"
    },
    templateFormats: ["md", "njk"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    pathPrefix: "/"
  };
}
