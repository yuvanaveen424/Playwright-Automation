const fs = require('node:fs/promises');
const path = require('node:path');

class JsonReporter {
  constructor(options = {}) {
    this.outputFile = options.outputFile || 'test-results/results.json';
    this.tests = [];
    this.startedAt = null;
  }

  onBegin(config, suite) {
    this.startedAt = new Date();
    this.totalTests = suite.allTests().length;
  }

  onTestEnd(test, result) {
    this.tests.push({
      name: test.titlePath().join(' > '),
      status: result.status,
      durationMs: result.duration,
      errors: result.errors.map((error) => ({
        message: error.message || String(error),
        stack: error.stack || null,
      })),
    });
  }

  async onEnd(result) {
    if (this.tests.length === 0) {
      return;
    }

    const outputPath = path.resolve(this.outputFile);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });

    const summary = this.tests.reduce((counts, test) => {
      counts[test.status] = (counts[test.status] || 0) + 1;
      return counts;
    }, {});

    const report = {
      status: result.status,
      startedAt: this.startedAt ? this.startedAt.toISOString() : null,
      durationMs: result.duration,
      total: this.totalTests || this.tests.length,
      summary,
      tests: this.tests,
    };

    await fs.writeFile(outputPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  }
}

module.exports = JsonReporter;
