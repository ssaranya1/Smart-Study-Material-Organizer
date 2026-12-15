export const semesters = ["Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8"];
export const departments = ["Computer Science", "Information Technology", "Electronics", "Mechanical Engineering", "Business Administration"];
export const subjects = ["Data Structures", "Database Management Systems", "Computer Networks", "Operating Systems", "Discrete Mathematics"];
export const units = ["Unit 1", "Unit 2", "Unit 3", "Unit 4", "Unit 5"];

export const sampleMaterials = [
  {
    id: "sample-1",
    title: "Trees and Graphs — Lecture Notes",
    semester: "Semester 4",
    department: "Computer Science",
    subject: "Data Structures",
    unit: "Unit 3",
    topic: "Trees and Graphs",
    description: "Class notes covering tree traversals, binary search trees, and graph representations.",
    uploader: "Ananya Sharma",
    date: "2026-11-18",
    shared: true,
    sample: true,
    pages: 24,
  },
  {
    id: "sample-2",
    title: "SQL Queries and Joins",
    semester: "Semester 4",
    department: "Computer Science",
    subject: "Database Management Systems",
    unit: "Unit 2",
    topic: "Relational queries",
    description: "A concise guide to SQL joins, nested queries, and aggregate functions.",
    uploader: "Rohan Mehta",
    date: "2026-11-15",
    shared: true,
    sample: true,
    pages: 18,
  },
  {
    id: "sample-3",
    title: "Network Layer — Revision",
    semester: "Semester 4",
    department: "Computer Science",
    subject: "Computer Networks",
    unit: "Unit 3",
    topic: "Routing",
    description: "Revision handout on IP addressing, routing algorithms, and subnetting.",
    uploader: "Meera Iyer",
    date: "2026-11-10",
    shared: true,
    sample: true,
    pages: 16,
  },
  {
    id: "sample-4",
    title: "Process Scheduling",
    semester: "Semester 3",
    department: "Computer Science",
    subject: "Operating Systems",
    unit: "Unit 2",
    topic: "CPU scheduling",
    description: "Worked examples for FCFS, SJF, priority, and round-robin scheduling.",
    uploader: "Kabir Rao",
    date: "2026-10-28",
    shared: true,
    sample: true,
    pages: 12,
  },
];

export const sampleQuestions = {
  "Data Structures": {
    "Unit 3": {
      "2-mark": ["Define a binary search tree.", "What is the height of a tree?", "State one difference between BFS and DFS."],
      "5-mark": ["Explain preorder, inorder, and postorder tree traversals.", "Describe adjacency-list and adjacency-matrix graph representations."],
      "10-mark": ["Explain binary search tree insertion and deletion with suitable examples."],
      "15-mark": ["Discuss graph traversal algorithms BFS and DFS, including their applications and complexity."],
    },
    "Unit 1": {
      "2-mark": ["Define an abstract data type.", "What is the time complexity of binary search?"],
      "5-mark": ["Compare arrays and linked lists.", "Explain stack operations with an example."],
      "10-mark": ["Describe queue implementations and their operations."],
      "15-mark": ["Explain common linear data structures and compare their operations and use cases."],
    },
  },
  "Database Management Systems": {
    "Unit 2": {
      "2-mark": ["What is a primary key?", "Define a natural join."],
      "5-mark": ["Explain the different types of SQL joins.", "Describe aggregate functions in SQL."],
      "10-mark": ["Write and explain SQL queries using grouping, joins, and nested queries."],
      "15-mark": ["Discuss relational algebra operations and illustrate their use with examples."],
    },
  },
  "Computer Networks": {
    "Unit 3": {
      "2-mark": ["What is subnetting?", "Define a routing table."],
      "5-mark": ["Compare distance-vector and link-state routing.", "Explain IPv4 addressing."],
      "10-mark": ["Describe how a router forwards an IP packet across networks."],
      "15-mark": ["Explain routing algorithms and compare their convergence, overhead, and scalability."],
    },
  },
};

export const answerSamples = {
  "2 marks": "A binary search tree is a node-based data structure where each node's left subtree contains smaller values and its right subtree contains larger values. This ordering supports efficient searching, insertion, and deletion.",
  "5 marks": "A binary search tree (BST) stores values in an ordered tree. For every node, values in the left subtree are smaller and values in the right subtree are larger. Search begins at the root and follows the appropriate branch at each step. Insertion uses the same comparisons to find an empty position. The average time for these operations is O(log n) when the tree is balanced, while a skewed tree can take O(n).",
  "10 marks": "A binary search tree (BST) is a binary tree that maintains an ordering rule: for each node, all keys in its left subtree are smaller and all keys in its right subtree are larger. To search, compare the target with the root and continue into the left or right subtree. Insertion follows this path until it finds an empty child position. Deletion has three cases: remove a leaf directly; replace a node with its only child; or replace a node with its inorder successor (the smallest key in its right subtree) when it has two children. These operations take O(h), where h is the tree height. A balanced tree has O(log n) height, while a skewed tree may have O(n) height.",
  "15 marks": "A binary search tree (BST) is a dynamic data structure whose nodes satisfy an ordering property: each key in the left subtree is smaller than the node's key, and each key in the right subtree is larger. This property makes inorder traversal produce keys in sorted order.\n\nSearching starts at the root. If the target is smaller, search the left subtree; if larger, search the right subtree. Insertion follows the same comparisons until an empty child position is reached. Deletion is handled in three cases: a leaf can be removed directly; a node with one child is replaced by that child; a node with two children is replaced by its inorder successor or predecessor, which is then removed from its original position.\n\nSearch, insertion, and deletion take O(h), where h is the height. For a balanced tree this is O(log n), but an unbalanced, skewed tree can require O(n). Balanced variants such as AVL trees address this worst case by maintaining height constraints. BSTs are useful when ordered traversal and dynamic updates are both required.",
};
