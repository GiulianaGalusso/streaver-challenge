import { defineConfig } from "cypress";
import Database from "better-sqlite3";
import { lstatSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";

export default defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      const { E2E_DIR: dir, E2E_URL: url, DATABASE_URL } = process.env;
      if (!dir || dirname(dir) !== resolve(tmpdir()) || !/^streaver-e2e-\w{6}$/.test(basename(dir))
        || !url || !/^http:\/\/127\.0\.0\.1:\d+$/.test(url)) {
        throw new Error("Use npm run test:e2e or npm run test:e2e:open.");
      }
      config.baseUrl = url;
      const file = join(dir, "test.db");
      on("task", {
        resetDatabase() {
          if (DATABASE_URL !== `file:${file}` || lstatSync(dir).isSymbolicLink()
            || !lstatSync(file).isFile() || lstatSync(file).nlink !== 1) {
            throw new Error("Expected an isolated SQLite database.");
          }
          const db = new Database(file, { fileMustExist: true });
          try {
            db.exec(`
              BEGIN;
              DELETE FROM Post;
              DELETE FROM User;
              INSERT INTO User (id, name, username) VALUES
                (1, 'Alice Johnson', 'alice'), (2, 'Bob Smith', 'bob'), (3, 'Carol Davis', 'carol');
              INSERT INTO Post (id, userId, title, body) VALUES
                (1, 1, 'First light', 'A morning walk.'),
                (2, 1, 'On the trail', 'Notes from the hills.'),
                (3, 1, 'At the summit', 'A clear view.'),
                (4, 2, 'City streets', 'A change of pace.'),
                (5, 2, 'Night train', 'Heading home.');
              COMMIT;
            `);
          } finally {
            db.close();
          }
          return null;
        },
      });
      return config;
    },
  },
});
