/**
 * Grocery Price Tracker
 *
 * @file validateHeaders.mjs
 * @description Validates standardized JSDoc headers in application
 *              source files and automated test files.
 * @author Kelly Stinson
 */

import { readdirSync, readFileSync } from "node:fs";
import { join, basename, extname } from "node:path";

/**
 * Recursively discovers JavaScript source and module files and sorts their paths.
 *
 * @param {string} directory - Directory to scan.
 * @returns {string[]} Sorted paths to .js and .mjs files.
 */
function findSourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const path = join(directory, entry.name);

      if (entry.isDirectory()) {
        return findSourceFiles(path);
      }

      return [".js", ".mjs"].includes(extname(path)) ? [path] : [];
    })
    .sort();
}

const files = [...findSourceFiles("src"), ...findSourceFiles("scripts")].sort();

let passed = 0;
let failed = 0;

for (const file of files) {
  const content = readFileSync(file, "utf8");
  const match = content.match(/^\s*\/\*\*([\s\S]*?)\*\//);
  const errors = [];

  if (!match) {
    errors.push("Missing JSDoc header");
  } else {
    const header = match[1];

    if (!/^\s*\*\s+Grocery Price Tracker\s*$/m.test(header)) {
      errors.push("Missing or incorrect application name");
    }

    const filename = header.match(/@file\s+(\S+)/);

    if (!filename) {
      errors.push("Missing @file");
    } else if (filename[1] !== basename(file)) {
      errors.push(`Incorrect @file: ${filename[1]}`);
    }

    if (!/@description[ \t]+\S/.test(header)) {
      errors.push("Missing @description");
    }

    if (!/@author[ \t]+Kelly Stinson[ \t]*$/m.test(header)) {
      errors.push("Missing or incorrect @author");
    }
  }

  if (errors.length > 0) {
    failed++;
    console.log(`FAIL  ${file}`);

    for (const error of errors) {
      console.log(`      - ${error}`);
    }
  } else {
    passed++;
    console.log(`PASS  ${file}`);
  }
}

console.log("\nHeader Validation Results");
console.log("----------------------------------------");
console.log(`Files checked: ${files.length}`);
console.log(`Passed:        ${passed}`);
console.log(`Failed:        ${failed}`);

process.exitCode = failed > 0 ? 1 : 0;
