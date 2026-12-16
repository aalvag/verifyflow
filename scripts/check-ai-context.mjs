import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const RULES_DIR = path.join(ROOT, "ai-context/rules");
const INDEX_PATH = path.join(RULES_DIR, "INDEX.md");
const SKILLS_DIR = path.join(ROOT, "ai-context/skills");
const AGENT_SKILLS_DIR = path.join(ROOT, ".agents/skills");

const FORBIDDEN_TERMS = ["front-b2b", "global66", "calcifer"];

const errors = [];

function fail(msg) {
  errors.push(msg);
}

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  return match ? match[1] : null;
}

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

// 1. Validate INDEX.md and rule files
if (!fs.existsSync(INDEX_PATH)) {
  fail("Missing ai-context/rules/INDEX.md");
} else {
  const indexContent = fs.readFileSync(INDEX_PATH, "utf8");
  const referencedRules = new Set();
  const ruleMatches = indexContent.matchAll(/`ai-context\/rules\/([^`]+\.md)`/g);
  for (const m of ruleMatches) {
    referencedRules.add(m[1]);
  }

  for (const ruleFile of referencedRules) {
    const fullPath = path.join(RULES_DIR, ruleFile);
    if (!fs.existsSync(fullPath)) {
      fail(`INDEX.md references missing rule: ai-context/rules/${ruleFile}`);
      continue;
    }
    const fm = parseFrontmatter(fs.readFileSync(fullPath, "utf8"));
    if (!fm || !/^paths:\s*\[.+\]/m.test(fm)) {
      fail(`Rule ai-context/rules/${ruleFile} must have frontmatter with a non-empty paths: [...] array`);
    }
  }

  for (const entry of fs.readdirSync(RULES_DIR)) {
    if (entry.endsWith(".md") && entry !== "INDEX.md" && !referencedRules.has(entry)) {
      fail(`Rule ai-context/rules/${entry} is not registered in ai-context/rules/INDEX.md`);
    }
  }

  // 2. Validate skills and .agents/skills symlinks
  const skillDirs = fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  for (const skillName of skillDirs) {
    const skillMd = path.join(SKILLS_DIR, skillName, "SKILL.md");
    if (!fs.existsSync(skillMd)) {
      fail(`Skill ai-context/skills/${skillName} is missing SKILL.md`);
    } else {
      const fm = parseFrontmatter(fs.readFileSync(skillMd, "utf8"));
      if (!fm || !/^name:\s*\S+/m.test(fm) || !/^description:/m.test(fm)) {
        fail(`Skill ai-context/skills/${skillName}/SKILL.md must declare name: and description: in frontmatter`);
      }
    }

    const symlinkPath = path.join(AGENT_SKILLS_DIR, skillName);
    if (!fs.existsSync(symlinkPath)) {
      fail(`Missing .agents/skills/${skillName} symlink`);
    } else {
      const stat = fs.lstatSync(symlinkPath);
      if (!stat.isSymbolicLink()) {
        fail(`.agents/skills/${skillName} must be a symlink to ../../ai-context/skills/${skillName}`);
      } else {
        const target = fs.readlinkSync(symlinkPath);
        const expected = `../../ai-context/skills/${skillName}`;
        if (target !== expected) {
          fail(`.agents/skills/${skillName} points to "${target}", expected "${expected}"`);
        }
      }
    }
  }

  for (const entry of fs.readdirSync(AGENT_SKILLS_DIR)) {
    const full = path.join(AGENT_SKILLS_DIR, entry);
    if (!fs.existsSync(full)) {
      fail(`Broken symlink in .agents/skills/${entry}`);
    }
  }

  // 3. Hygiene check on AGENTS.md and ai-context/
  const filesToScan = [path.join(ROOT, "AGENTS.md"), ...walkFiles(path.join(ROOT, "ai-context"))];
  for (const file of filesToScan) {
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, "utf8").toLowerCase();
    for (const term of FORBIDDEN_TERMS) {
      if (text.includes(term)) {
        fail(`Forbidden internal reference "${term}" found in ${path.relative(ROOT, file)}`);
      }
    }
  }

  if (errors.length === 0) {
    console.log(
      `ai-context OK: ${referencedRules.size} rules, ${skillDirs.length} skills, ${skillDirs.length} symlinks verified.`,
    );
  }
}

if (errors.length > 0) {
  console.error("ai-context validation failed:");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}
