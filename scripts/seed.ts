import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dagna?replicaSet=rs0';

// Import Mongoose Models
import { User } from '../server/src/models/User.js';
import { Problem } from '../server/src/models/Problem.js';
import { ProblemVersion } from '../server/src/models/ProblemVersion.js';
import { Contest } from '../server/src/models/Contest.js';
import { Standing } from '../server/src/models/Standing.js';
import { Submission } from '../server/src/models/Submission.js';
import { ROLES, SCORING_MODES, CONTEST_STATES } from '@dagna/shared';

async function seed() {
  console.log('🌱 [DAGNA-SEED] Connecting to MongoDB:', MONGO_URI.replace(/\/\/.*@/, '//***@'));
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  console.log('✅ [DAGNA-SEED] Connected to MongoDB.');

  // 1. Seed Users
  console.log('👥 Seeding users...');
  const passwordHash = await bcrypt.hash('DemoPass2026!', 10);

  const usersData = [
    {
      handle: 'demo_admin',
      displayName: 'Adnan (Admin)',
      email: 'admin.demo@dagna.dev',
      role: ROLES.ADMIN,
      rating: 2400,
      solvedCount: 342,
      submissionCount: 512,
      isEmailVerified: true,
      isPhoneVerified: true,
      phone: '+251911223344',
      passwordHash,
    },
    {
      handle: 'demo_setter',
      displayName: 'Solomon (Problem Setter)',
      email: 'setter.demo@dagna.dev',
      role: ROLES.SETTER,
      rating: 2150,
      solvedCount: 280,
      submissionCount: 420,
      isEmailVerified: true,
      isPhoneVerified: true,
      phone: '+251922334455',
      passwordHash,
    },
    {
      handle: 'demo_contestant',
      displayName: 'Kidus (Candidate Master)',
      email: 'contestant.demo@dagna.dev',
      role: ROLES.USER,
      rating: 1950,
      solvedCount: 198,
      submissionCount: 310,
      isEmailVerified: true,
      isPhoneVerified: true,
      phone: '+251933445566',
      passwordHash,
    },
    {
      handle: 'alex_tourist',
      displayName: 'Alex Tourist',
      email: 'tourist@dagna.dev',
      role: ROLES.USER,
      rating: 2850,
      solvedCount: 580,
      submissionCount: 620,
      isEmailVerified: true,
      isPhoneVerified: false,
      passwordHash,
    },
    {
      handle: 'beth_algo',
      displayName: 'Bethlehem T.',
      email: 'beth@dagna.dev',
      role: ROLES.USER,
      rating: 1680,
      solvedCount: 88,
      submissionCount: 140,
      isEmailVerified: true,
      isPhoneVerified: true,
      phone: '+251944556677',
      passwordHash,
    },
  ];

  const userDocs: Record<string, any> = {};
  for (const u of usersData) {
    let doc = await User.findOne({ handle: u.handle });
    if (!doc) {
      doc = await User.create(u);
    } else {
      Object.assign(doc, u);
      await doc.save();
    }
    userDocs[u.handle] = doc;
  }
  console.log(`✅ Seeded ${Object.keys(userDocs).length} users.`);

  // 2. Seed 10 Classic Competitive Programming Problems
  console.log('📚 Seeding 10 classic algorithmic problems...');

  const problemsData = [
    {
      slug: 'two-sum',
      title: 'Two Sum',
      difficulty: 800,
      tags: ['arrays', 'hash-table', 'two-pointers'],
      limits: { cpuTimeMs: 1000, memoryLimitMB: 256, outputLimitBytes: 1048576, sourceLimitBytes: 65536 },
      statements: {
        en: {
          title: 'Two Sum',
          description: 'Given an array of integers $nums$ and an integer $target$, return indices of the two numbers such that they add up to $target$.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice. Output the 0-based indices separated by a space in ascending order.',
          inputFormat: 'The first line contains two integers $N$ ($2 \\le N \\le 10^5$) and $target$ ($-10^9 \\le target \\le 10^9$).\nThe second line contains $N$ space-separated integers $nums_i$ ($-10^9 \\le nums_i \\le 10^9$).',
          outputFormat: 'Print two space-separated integers representing the 0-based indices of the two numbers.',
          notes: 'Time complexity should be $O(N)$ using a hash map or $O(N \\log N)$ using sorting.',
        },
        am: {
          title: 'የሁለት ድምር (Two Sum)',
          description: 'የቁጥሮች ዝርዝር እና የዒላማ ድምር ተሰጥቷል። ድምራቸው ዒላማውን የሚያስገኙ የሁለቱን ቁጥሮች መረጃ ጠቋሚ (indices) ፈልጉ።',
          inputFormat: 'በመጀመሪያው መስመር የቁጥሮቹ ብዛት $N$ እና $target$ ይሰጣሉ። በሁለተኛው መስመር $N$ ቁጥሮች ይሰጣሉ።',
          outputFormat: 'ሁለቱን ኢንዴክሶች በክፍተት ለይታችሁ አትሙ።',
        },
      },
      samples: [
        { input: '4 9\n2 7 11 15\n', output: '0 1\n', explanation: 'nums[0] + nums[1] = 2 + 7 = 9.' },
        { input: '3 6\n3 2 4\n', output: '1 2\n', explanation: 'nums[1] + nums[2] = 2 + 4 = 6.' },
      ],
      editorial: {
        solutionText: 'Use a hash map to store the value to index mapping. For each element $x$ at index $i$, check if $target - x$ exists in the hash map. If so, return the pair of indices.',
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(N)',
        codeSnippets: {
          cpp: '#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios_base::sync_with_stdio(false);\n    cin.tie(NULL);\n    int n; long long target;\n    if (!(cin >> n >> target)) return 0;\n    unordered_map<long long, int> seen;\n    for (int i = 0; i < n; i++) {\n        long long x; cin >> x;\n        long long diff = target - x;\n        if (seen.count(diff)) {\n            cout << seen[diff] << " " << i << "\\n";\n            return 0;\n        }\n        seen[x] = i;\n    }\n    return 0;\n}\n',
          python: 'import sys\n\ndef main():\n    input = sys.stdin.read().split()\n    if not input: return\n    n, target = int(input[0]), int(input[1])\n    nums = [int(x) for x in input[2:2+n]]\n    seen = {}\n    for i, x in enumerate(nums):\n        diff = target - x\n        if diff in seen:\n            print(f"{seen[diff]} {i}")\n            return\n        seen[x] = i\n\nif __name__ == "__main__":\n    main()\n',
        },
      },
    },
    {
      slug: 'valid-parentheses',
      title: 'Valid Parentheses',
      difficulty: 900,
      tags: ['stack', 'strings'],
      limits: { cpuTimeMs: 1000, memoryLimitMB: 256, outputLimitBytes: 1048576, sourceLimitBytes: 65536 },
      statements: {
        en: {
          title: 'Valid Parentheses',
          description: 'Given a string $s$ containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine if the input string is valid.\nAn input string is valid if open brackets are closed by the same type of brackets and in the correct order.',
          inputFormat: 'A single non-empty string $s$ consisting of brackets ($1 \\le |s| \\le 10^5$).',
          outputFormat: 'Print `YES` if the string is valid, or `NO` otherwise.',
        },
      },
      samples: [
        { input: '()[]{}\n', output: 'YES\n', explanation: 'All brackets match in order.' },
        { input: '(]\n', output: 'NO\n', explanation: 'Mismatch between ( and ].' },
      ],
      editorial: {
        solutionText: 'Push opening brackets onto a stack. When encountering a closing bracket, verify that the stack is non-empty and the top matches.',
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(N)',
        codeSnippets: {
          cpp: '#include <iostream>\n#include <string>\n#include <stack>\nusing namespace std;\n\nint main() {\n    string s; if (!(cin >> s)) return 0;\n    stack<char> st;\n    for (char c : s) {\n        if (c == \'(\' || c == \'[\' || c == \'{\') st.push(c);\n        else {\n            if (st.empty()) { cout << "NO\\n"; return 0; }\n            char top = st.top(); st.pop();\n            if ((c == \')\' && top != \'(\') || (c == \']\' && top != \'[\') || (c == \'}\' && top != \'{\')) {\n                cout << "NO\\n"; return 0;\n            }\n        }\n    }\n    cout << (st.empty() ? "YES" : "NO") << "\\n";\n    return 0;\n}\n',
        },
      },
    },
    {
      slug: 'longest-substring-without-repeating',
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 1200,
      tags: ['sliding-window', 'hash-table', 'strings'],
      limits: { cpuTimeMs: 1500, memoryLimitMB: 256, outputLimitBytes: 1048576, sourceLimitBytes: 65536 },
      statements: {
        en: {
          title: 'Longest Substring Without Repeating Characters',
          description: 'Given a string $s$, find the length of the longest substring without repeating characters.',
          inputFormat: 'A single line containing the string $s$ ($0 \\le |s| \\le 10^5$).',
          outputFormat: 'Print a single integer representing the maximum length.',
        },
      },
      samples: [
        { input: 'abcabcbb\n', output: '3\n', explanation: 'The answer is "abc", with the length of 3.' },
        { input: 'bbbbb\n', output: '1\n', explanation: 'The answer is "b", with the length of 1.' },
      ],
      editorial: {
        solutionText: 'Use a sliding window with two pointers $[left, right]$ and maintain the last seen index of each character.',
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(min(N, \\Sigma))',
      },
    },
    {
      slug: 'knapsack-01',
      title: '0/1 Knapsack Problem',
      difficulty: 1400,
      tags: ['dynamic-programming'],
      limits: { cpuTimeMs: 2000, memoryLimitMB: 256, outputLimitBytes: 1048576, sourceLimitBytes: 65536 },
      statements: {
        en: {
          title: '0/1 Knapsack Problem',
          description: 'You are given $N$ items, each with a weight $w_i$ and value $v_i$. You have a knapsack that can hold at most weight $W$. Find the maximum total value of items you can put into the knapsack.',
          inputFormat: 'The first line contains $N$ and $W$ ($1 \\le N \\le 1000$, $1 \\le W \\le 2000$).\nThe next $N$ lines each contain two integers $w_i$ and $v_i$.',
          outputFormat: 'Print the maximum total value achievable.',
        },
      },
      samples: [
        { input: '4 7\n1 1\n3 4\n4 5\n5 7\n', output: '9\n', explanation: 'Pick items 2 and 4 with weights 3 + 4 = 7, total value 4 + 5 = 9.' },
      ],
      editorial: {
        solutionText: 'Classic 0/1 Knapsack DP. $dp[w] = \\max(dp[w], dp[w - w_i] + v_i)$ evaluated in reverse order of weight.',
        timeComplexity: 'O(N \\cdot W)',
        spaceComplexity: 'O(W)',
      },
    },
    {
      slug: 'dijkstra-shortest-path',
      title: 'Single-Source Shortest Path (Dijkstra)',
      difficulty: 1500,
      tags: ['graphs', 'shortest-path', 'greedy'],
      limits: { cpuTimeMs: 2000, memoryLimitMB: 512, outputLimitBytes: 1048576, sourceLimitBytes: 65536 },
      statements: {
        en: {
          title: 'Single-Source Shortest Path (Dijkstra)',
          description: 'Given a directed weighted graph with $N$ vertices and $M$ edges, find the shortest distance from node 1 to node $N$.',
          inputFormat: 'First line contains $N$ and $M$ ($1 \\le N \\le 10^5, 1 \\le M \\le 2 \\cdot 10^5$).\nNext $M$ lines contain $u, v, w$ (1-indexed nodes and non-negative weight).',
          outputFormat: 'Print the shortest distance, or -1 if unreachable.',
        },
      },
      samples: [
        { input: '4 4\n1 2 1\n2 4 2\n1 3 4\n3 4 1\n', output: '3\n', explanation: 'Path 1 -> 2 -> 4 costs 1 + 2 = 3.' },
      ],
      editorial: {
        solutionText: 'Use Dijkstra algorithm with a min-priority queue (`std::priority_queue` in C++).',
        timeComplexity: 'O((N + M) \\log N)',
        spaceComplexity: 'O(N + M)',
      },
    },
    {
      slug: 'merge-intervals',
      title: 'Merge Overlapping Intervals',
      difficulty: 1100,
      tags: ['sorting', 'intervals'],
      limits: { cpuTimeMs: 1500, memoryLimitMB: 256, outputLimitBytes: 1048576, sourceLimitBytes: 65536 },
      statements: {
        en: {
          title: 'Merge Overlapping Intervals',
          description: 'Given an array of intervals $[start_i, end_i]$, merge all overlapping intervals.',
          inputFormat: 'First line contains $N$ ($1 \\le N \\le 10^5$). Next $N$ lines each contain $start_i, end_i$.',
          outputFormat: 'Print merged intervals, one per line.',
        },
      },
      samples: [
        { input: '4\n1 3\n2 6\n8 10\n15 18\n', output: '1 6\n8 10\n15 18\n' },
      ],
      editorial: {
        solutionText: 'Sort intervals by start time. Iterate and expand the current interval if next interval starts before current ends.',
        timeComplexity: 'O(N \\log N)',
        spaceComplexity: 'O(N)',
      },
    },
    {
      slug: 'median-two-sorted-arrays',
      title: 'Median of Two Sorted Arrays',
      difficulty: 2000,
      tags: ['binary-search', 'divide-and-conquer'],
      limits: { cpuTimeMs: 2000, memoryLimitMB: 512, outputLimitBytes: 1048576, sourceLimitBytes: 65536 },
      statements: {
        en: {
          title: 'Median of Two Sorted Arrays',
          description: 'Given two sorted arrays $A$ and $B$ of size $M$ and $N$, find the median of the two sorted arrays in $O(\\log(\\min(M, N)))$ time.',
          inputFormat: 'First line contains sizes $M$ and $N$. Second line contains elements of $A$. Third line contains elements of $B$.',
          outputFormat: 'Print the median formatted to 1 decimal place.',
        },
      },
      samples: [
        { input: '2 1\n1 3\n2\n', output: '2.0\n' },
        { input: '2 2\n1 2\n3 4\n', output: '2.5\n' },
      ],
      editorial: {
        solutionText: 'Binary search on the partition cut of the smaller array.',
        timeComplexity: 'O(\\log(\\min(M, N)))',
        spaceComplexity: 'O(1)',
      },
    },
    {
      slug: 'trapping-rain-water',
      title: 'Trapping Rain Water',
      difficulty: 1800,
      tags: ['two-pointers', 'monotonic-stack'],
      limits: { cpuTimeMs: 2000, memoryLimitMB: 256, outputLimitBytes: 1048576, sourceLimitBytes: 65536 },
      statements: {
        en: {
          title: 'Trapping Rain Water',
          description: 'Given $N$ non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
          inputFormat: 'First line contains $N$ ($1 \\le N \\le 10^5$). Second line contains $N$ elevations.',
          outputFormat: 'Print a single integer representing total trapped water.',
        },
      },
      samples: [
        { input: '12\n0 1 0 2 1 0 1 3 2 1 2 1\n', output: '6\n' },
      ],
      editorial: {
        solutionText: 'Use two pointers from left and right, maintaining `maxLeft` and `maxRight`.',
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(1)',
      },
    },
    {
      slug: 'word-ladder',
      title: 'Word Ladder (Shortest Transformation)',
      difficulty: 1700,
      tags: ['bfs', 'graphs'],
      limits: { cpuTimeMs: 2500, memoryLimitMB: 512, outputLimitBytes: 1048576, sourceLimitBytes: 65536 },
      statements: {
        en: {
          title: 'Word Ladder',
          description: 'Find the length of the shortest transformation sequence from $beginWord$ to $endWord$ using a dictionary, where each step changes exactly one letter.',
          inputFormat: 'First line: $beginWord$ and $endWord$. Second line: $K$ words in dictionary.',
          outputFormat: 'Print the length of sequence, or 0 if impossible.',
        },
      },
      samples: [
        { input: 'hit cog\n6\nhot dot dog lot log cog\n', output: '5\n', explanation: 'hit -> hot -> dot -> dog -> cog (5 words).' },
      ],
      editorial: {
        solutionText: 'Bidirectional BFS exploring words with 1-character edit distance.',
        timeComplexity: 'O(M^2 \\cdot N)',
        spaceComplexity: 'O(M \\cdot N)',
      },
    },
    {
      slug: 'alien-dictionary',
      title: 'Alien Dictionary Order',
      difficulty: 1900,
      tags: ['topological-sort', 'graphs'],
      limits: { cpuTimeMs: 2000, memoryLimitMB: 512, outputLimitBytes: 1048576, sourceLimitBytes: 65536 },
      statements: {
        en: {
          title: 'Alien Dictionary Order',
          description: 'Given a sorted dictionary of alien language words, derive the lexicographical order of letters in the language.',
          inputFormat: 'First line contains $N$ words. Next $N$ lines contain words sorted lexicographically.',
          outputFormat: 'Print the characters in alien alphabetical order, or empty string if invalid.',
        },
      },
      samples: [
        { input: '5\nwrt\nwrf\ner\nett\nrftt\n', output: 'wertf\n' },
      ],
      editorial: {
        solutionText: 'Construct directed acyclic graph from adjacent word prefix differences and perform Kahn’s topological sort.',
        timeComplexity: 'O(C)',
        spaceComplexity: 'O(1)',
      },
    },
  ];

  const problemDocs: Record<string, any> = {};
  for (const p of problemsData) {
    let prob = await Problem.findOne({ slug: p.slug });
    if (!prob) {
      prob = await Problem.create({
        slug: p.slug,
        title: p.title,
        authorId: userDocs['demo_setter']._id,
        visibility: 'public',
        tags: p.tags,
        difficulty: p.difficulty,
        source: 'Dagna Algorithmic Benchmark',
        license: 'CC-BY-SA-4.0',
      });
    }

    // Create Version
    let version = await ProblemVersion.findOne({ problemId: prob._id, version: 1 });
    if (!version) {
      version = await ProblemVersion.create({
        problemId: prob._id,
        version: 1,
        packageHash: crypto.createHash('sha256').update(p.slug).digest('hex'),
        statements: p.statements,
        samples: p.samples,
        limits: p.limits,
        scoring: { mode: SCORING_MODES.ICPC },
        tests: p.samples.map((s, idx) => ({
          index: idx + 1,
          inputHash: crypto.createHash('sha256').update(s.input).digest('hex'),
          answerHash: crypto.createHash('sha256').update(s.output).digest('hex'),
          isSample: true,
        })),
        checker: { type: 'tokens' },
        editorial: p.editorial,
      });

      prob.currentVersionId = version._id;
      await prob.save();
    }
    problemDocs[p.slug] = prob;
  }
  console.log(`✅ Seeded ${Object.keys(problemDocs).length} problems with versions and editorials.`);

  // 3. Seed Contest
  console.log('🏆 Seeding Contest...');
  const contestTitle = 'Dagna Inaugural Contest #1 (Div 1 + Div 2)';
  let contest = await Contest.findOne({ title: contestTitle });

  const contestProblems = [
    { problemId: problemDocs['two-sum']._id, label: 'A', points: 1 },
    { problemId: problemDocs['valid-parentheses']._id, label: 'B', points: 1 },
    { problemId: problemDocs['longest-substring-without-repeating']._id, label: 'C', points: 1 },
    { problemId: problemDocs['knapsack-01']._id, label: 'D', points: 1 },
    { problemId: problemDocs['dijkstra-shortest-path']._id, label: 'E', points: 1 },
  ];

  const now = new Date();
  const startAt = new Date(now.getTime() - 45 * 60 * 1000); // Started 45 mins ago
  const endAt = new Date(now.getTime() + 75 * 60 * 1000); // Ends in 75 mins

  if (!contest) {
    contest = await Contest.create({
      title: contestTitle,
      description: 'The first official rated ICPC contest hosted on Dagna (ዳኛ) with sandboxed C++, Python, and JS execution.',
      visibility: 'public',
      mode: SCORING_MODES.ICPC,
      startAt,
      endAt,
      penaltyMinutes: 20,
      rated: true,
      state: CONTEST_STATES.RUNNING,
      problems: contestProblems,
      showVerdictsDuringContest: true,
      isScoreboardFrozen: false,
      participantCount: 4,
      createdById: userDocs['demo_admin']._id,
    });
  }

  // 4. Seed Standings
  console.log('📊 Seeding contest standings...');
  await Standing.deleteMany({ contestId: contest._id });

  const standingsData = [
    {
      contestId: contest._id,
      userId: userDocs['alex_tourist']._id,
      rank: 1,
      rankKey: '000000050000000000000120',
      solvedCount: 5,
      penaltyMinutes: 120,
      problemResults: [
        { label: 'A', solved: true, attempts: 1, solvedAtSeconds: 300, penaltyMinutes: 5 },
        { label: 'B', solved: true, attempts: 1, solvedAtSeconds: 600, penaltyMinutes: 10 },
        { label: 'C', solved: true, attempts: 1, solvedAtSeconds: 1200, penaltyMinutes: 20 },
        { label: 'D', solved: true, attempts: 2, solvedAtSeconds: 2100, penaltyMinutes: 45 },
        { label: 'E', solved: true, attempts: 1, solvedAtSeconds: 2400, penaltyMinutes: 40 },
      ],
    },
    {
      contestId: contest._id,
      userId: userDocs['demo_contestant']._id,
      rank: 2,
      rankKey: '000000040000000000000180',
      solvedCount: 4,
      penaltyMinutes: 180,
      problemResults: [
        { label: 'A', solved: true, attempts: 1, solvedAtSeconds: 400, penaltyMinutes: 6 },
        { label: 'B', solved: true, attempts: 1, solvedAtSeconds: 900, penaltyMinutes: 15 },
        { label: 'C', solved: true, attempts: 2, solvedAtSeconds: 1800, penaltyMinutes: 50 },
        { label: 'D', solved: true, attempts: 1, solvedAtSeconds: 2700, penaltyMinutes: 45 },
        { label: 'E', solved: false, attempts: 3 },
      ],
    },
    {
      contestId: contest._id,
      userId: userDocs['beth_algo']._id,
      rank: 3,
      rankKey: '000000030000000000000140',
      solvedCount: 3,
      penaltyMinutes: 140,
      problemResults: [
        { label: 'A', solved: true, attempts: 1, solvedAtSeconds: 500, penaltyMinutes: 8 },
        { label: 'B', solved: true, attempts: 2, solvedAtSeconds: 1400, penaltyMinutes: 43 },
        { label: 'C', solved: true, attempts: 1, solvedAtSeconds: 2200, penaltyMinutes: 36 },
        { label: 'D', solved: false, attempts: 1 },
      ],
    },
  ];

  for (const st of standingsData) {
    await Standing.create(st);
  }
  console.log(`✅ Seeded ${standingsData.length} standing records.`);

  console.log('\n🎉 [DAGNA-SEED] Seeding successfully completed!');
  console.log('You can now log in immediately with:');
  console.log('  👑 Admin:       admin.demo@dagna.dev / DemoPass2026!');
  console.log('  📝 Setter:      setter.demo@dagna.dev / DemoPass2026!');
  console.log('  🏆 Contestant:  contestant.demo@dagna.dev / DemoPass2026!');
  console.log('  (Or use the 1-Click "Demo Login" switcher in the top navbar)\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ [DAGNA-SEED] Failed:', err);
  process.exit(1);
});
