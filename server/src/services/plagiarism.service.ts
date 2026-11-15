import crypto from 'node:crypto';

export interface Fingerprint {
  hash: string;
  pos: number;
}

export interface PlagiarismPair {
  submission1: {
    id: string;
    userId: string;
    handle: string;
    language: string;
  };
  submission2: {
    id: string;
    userId: string;
    handle: string;
    language: string;
  };
  problemId: string;
  problemTitle?: string;
  similarityScore: number; // 0.0 to 1.0 (e.g. 0.85 = 85%)
  sharedFingerprintsCount: number;
  totalFingerprints1: number;
  totalFingerprints2: number;
  verdict: 'SUSPICIOUS' | 'HIGH_CONFIDENCE_MATCH' | 'CLEAN';
}

export class PlagiarismService {
  private static readonly K_GRAM_SIZE = 15;
  private static readonly WINDOW_SIZE = 10;

  /**
   * Normalize source code: remove comments, standardize whitespace,
   * replace variable/identifier names with generic tokens.
   */
  static tokenize(source: string): string {
    // 1. Remove comments
    let cleaned = source
      .replace(/\/\*[\s\S]*?\*\//g, ' ')
      .replace(/\/\/.*$/gm, ' ')
      .replace(/#.*$/gm, ' ');

    // 2. Remove string literals
    cleaned = cleaned.replace(/"([^"\\]|\\.)*"/g, '""');
    cleaned = cleaned.replace(/'([^'\\]|\\.)*'/g, "''");

    // 3. Normalize keywords vs identifiers
    // Keywords preserved for structural control flow
    const keywords = new Set([
      'for', 'while', 'if', 'else', 'return', 'int', 'long', 'void', 'def', 'class',
      'import', 'from', 'cin', 'cout', 'include', 'vector', 'const', 'let', 'var', 'function'
    ]);

    const tokens: string[] = [];
    const words = cleaned.match(/[a-zA-Z_][a-zA-Z0-9_]*|[^\s\w]/g) || [];

    for (const w of words) {
      if (keywords.has(w.toLowerCase())) {
        tokens.push(w.toLowerCase());
      } else if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(w)) {
        tokens.push('ID'); // Normalize identifier
      } else if (/^\d+$/.test(w)) {
        tokens.push('NUM'); // Normalize number
      } else {
        tokens.push(w);
      }
    }

    return tokens.join('');
  }

  /**
   * Winnowing algorithm: select robust fingerprints from k-grams using sliding minimum window.
   */
  static generateFingerprints(source: string): Set<string> {
    const tokens = this.tokenize(source);
    if (tokens.length < this.K_GRAM_SIZE) {
      // If code is too short, return whole hash
      const h = crypto.createHash('sha1').update(tokens).digest('hex').slice(0, 12);
      return new Set([h]);
    }

    // 1. Generate k-grams and their hashes
    const hashes: { hash: string; pos: number }[] = [];
    for (let i = 0; i <= tokens.length - this.K_GRAM_SIZE; i++) {
      const kgram = tokens.substring(i, i + this.K_GRAM_SIZE);
      const hash = crypto.createHash('sha1').update(kgram).digest('hex').slice(0, 12);
      hashes.push({ hash, pos: i });
    }

    // 2. Winnowing sliding window
    const fingerprints = new Set<string>();
    let minPos = -1;

    for (let i = 0; i <= hashes.length - this.WINDOW_SIZE; i++) {
      let minHash = hashes[i];
      let minIdx = i;

      for (let j = 1; j < this.WINDOW_SIZE; j++) {
        const curr = hashes[i + j];
        if (curr.hash <= minHash.hash) {
          minHash = curr;
          minIdx = i + j;
        }
      }

      if (minIdx !== minPos) {
        minPos = minIdx;
        fingerprints.add(minHash.hash);
      }
    }

    return fingerprints;
  }

  /**
   * Compute Jaccard / Overlap similarity between two sets of fingerprints.
   */
  static computeSimilarity(fp1: Set<string>, fp2: Set<string>): {
    similarityScore: number;
    intersectionCount: number;
  } {
    if (fp1.size === 0 || fp2.size === 0) {
      return { similarityScore: 0, intersectionCount: 0 };
    }

    let intersectionCount = 0;
    for (const h of fp1) {
      if (fp2.has(h)) {
        intersectionCount++;
      }
    }

    const minSize = Math.min(fp1.size, fp2.size);
    const similarityScore = minSize > 0 ? intersectionCount / minSize : 0;

    return { similarityScore, intersectionCount };
  }

  /**
   * Analyze submissions in a contest for code similarity across all problem solutions.
   */
  static checkContestPlagiarism(
    submissions: Array<{
      id: string;
      userId: string;
      handle: string;
      problemId: string;
      problemTitle?: string;
      language: string;
      source: string;
    }>,
    threshold: number = 0.65
  ): PlagiarismPair[] {
    // Group submissions by problem
    const byProblem: Record<string, typeof submissions> = {};
    for (const sub of submissions) {
      if (!byProblem[sub.problemId]) {
        byProblem[sub.problemId] = [];
      }
      byProblem[sub.problemId].push(sub);
    }

    const suspiciousPairs: PlagiarismPair[] = [];

    // Precompute fingerprints
    const fpCache = new Map<string, Set<string>>();
    for (const sub of submissions) {
      fpCache.set(sub.id, this.generateFingerprints(sub.source));
    }

    for (const [probId, problemSubs] of Object.entries(byProblem)) {
      for (let i = 0; i < problemSubs.length; i++) {
        for (let j = i + 1; j < problemSubs.length; j++) {
          const s1 = problemSubs[i];
          const s2 = problemSubs[j];

          // Same author submitting twice is not plagiarism
          if (s1.userId === s2.userId) continue;

          const fp1 = fpCache.get(s1.id)!;
          const fp2 = fpCache.get(s2.id)!;

          const { similarityScore, intersectionCount } = this.computeSimilarity(fp1, fp2);

          if (similarityScore >= threshold) {
            suspiciousPairs.push({
              submission1: {
                id: s1.id,
                userId: s1.userId,
                handle: s1.handle,
                language: s1.language,
              },
              submission2: {
                id: s2.id,
                userId: s2.userId,
                handle: s2.handle,
                language: s2.language,
              },
              problemId: probId,
              problemTitle: s1.problemTitle,
              similarityScore: Math.round(similarityScore * 100) / 100,
              sharedFingerprintsCount: intersectionCount,
              totalFingerprints1: fp1.size,
              totalFingerprints2: fp2.size,
              verdict:
                similarityScore >= 0.85
                  ? 'HIGH_CONFIDENCE_MATCH'
                  : 'SUSPICIOUS',
            });
          }
        }
      }
    }

    return suspiciousPairs.sort((a, b) => b.similarityScore - a.similarityScore);
  }
}
